// Sharing preview, encrypted health-link creation, QR codes, and session history.
// Depends on shared display helpers loaded by index.html.

var sharingHistoryKey = "healthAppSharingHistory";
var sharingHistory = loadSharingHistory();

    function getShareSelection() {
      return {
        problems: document.getElementById("share-problems").checked,
        allergies: document.getElementById("share-allergies").checked,
        medications: document.getElementById("share-medications").checked,
        immunizations: document.getElementById("share-immunizations").checked,
        results: document.getElementById("share-results").checked
      };
    }

    function renderSharePreview() {
      if (!summary) {
        document.getElementById("share-status").textContent = "Your health information is still loading. Please try again.";
        return;
      }
      var selection = getShareSelection();
      var panel = document.getElementById("share-preview");
      var patient = summary.patient;
      document.getElementById("preview-patient").textContent =
        formatName(patient) + " · " + (patient.birthDate || "Birth date not recorded") +
        " · " + (patient.gender || "Gender not recorded") +
        " · Patient information is always included";
      var target = document.getElementById("preview-sections");
      target.textContent = "";

      var definitions = [
        { key: "problems", title: "Problems", items: summary.problems, getDate: function (item) { return item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start); }, label: function (item) { return datedLine(codeText(item.code), "Date recorded", item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start)); } },
        { key: "allergies", title: "Allergies", items: summary.allergies, getDate: function (item) { return item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start); }, label: function (item) { return datedLine(codeText(item.code), "Date recorded", item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start)); } },
        { key: "medications", title: "Medications", items: summary.medications, getDate: function (item) { return item.authoredOn; }, label: medicationLine },
        { key: "immunizations", title: "Immunizations", items: summary.immunizations, getDate: function (item) { return item.occurrenceDateTime || item.occurrenceString; }, label: function (item) { return datedLine(codeText(item.vaccineCode), "Date administered", item.occurrenceDateTime || item.occurrenceString); } },
        { key: "results", title: "Labs & Observations", items: summary.results, getDate: function (item) { return item.effectiveDateTime || (item.effectivePeriod && item.effectivePeriod.start) || item.issued; }, label: resultLine }
      ];

      var selectedCount = 0;
      definitions.forEach(function (definition) {
        if (!selection[definition.key]) return;
        selectedCount += 1;
        var section = document.createElement("div");
        section.className = "preview-section";
        var heading = document.createElement("h4");
        heading.textContent = definition.title +
          (summary.sectionStatus[definition.key] === "unavailable" ? " · Unavailable" : " (" + definition.items.length + ")");
        section.appendChild(heading);
        var list = document.createElement("ul");
        var items = sortByMostRecent(definition.items, definition.getDate);
        if (summary.sectionStatus[definition.key] === "unavailable") {
          var unavailable = document.createElement("li");
          unavailable.textContent = "This section could not be retrieved and will not be safe to share until it loads successfully.";
          list.appendChild(unavailable);
        } else if (!items.length) {
          var empty = document.createElement("li");
          empty.textContent = "No records were returned by the health record for this section.";
          list.appendChild(empty);
        } else {
          items.forEach(function (item) {
            var content = definition.label(item);
            var line = document.createElement("li");
            if (content && typeof content === "object") {
              var detail = content.detail ? " · " + content.detail : "";
              line.textContent = (content.name || "Unnamed") + detail + " · " +
                (content.dateLabel || "Date") + ": " + (content.date || "Date not recorded");
            } else {
              line.textContent = content || "Unnamed";
            }
            list.appendChild(line);
          });
        }
        section.appendChild(list);
        target.appendChild(section);
      });

      if (!selectedCount) {
        var none = document.createElement("p");
        none.textContent = "No clinical sections selected. Only your patient information will be shared.";
        target.appendChild(none);
      }
      panel.hidden = false;
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    // SMART Health Link: encrypt the IPS, host it on the public SHL demo API,
    // then put that short manifest URL in the link. Spec:
    // https://hl7.org/fhir/uv/smart-health-cards-and-links/links-specification.html
    async function createHealthLink(data, selection, expirySeconds) {
      var status = document.getElementById("share-status");
      var unavailableSections = Object.keys(selection).filter(function (key) {
        return selection[key] && data.sectionStatus[key] === "unavailable";
      });
      if (unavailableSections.length) {
        status.textContent = "Cannot create the link yet. These selected sections could not be loaded: " +
          unavailableSections.join(", ") + ". Deselect them or try again after they load.";
        return;
      }
      status.textContent = "Encrypting your selected information…";
      var jose = await import("https://cdn.jsdelivr.net/npm/jose@4.15.5/+esm");
      var bundle = ipsBundle(data, selection);
      var keyBytes = crypto.getRandomValues(new Uint8Array(32));
      var key = base64url(keyBytes);
      var token = await new jose.CompactEncrypt(new TextEncoder().encode(JSON.stringify(bundle)))
        .setProtectedHeader({ alg: "dir", enc: "A256GCM", cty: "application/fhir+json" })
        .encrypt(keyBytes);

      status.textContent = "Hosting the encrypted file…";
      var created = await fetch("https://api.vaxx.link/api/shl", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}"
      });
      if (!created.ok) throw new Error("Could not create a health link (" + created.status + ").");
      var shl = await created.json();
      var uploaded = await fetch("https://api.vaxx.link/api/shl/" + encodeURIComponent(shl.id) + "/file", {
        method: "POST",
        headers: {
          "content-type": "application/fhir+json",
          authorization: "Bearer " + shl.managementToken
        },
        body: token
      });
      if (!uploaded.ok) throw new Error("Could not host the encrypted summary (" + uploaded.status + ").");

      var payload = {
        url: "https://api.vaxx.link/api/shl/" + shl.id,
        key: key,
        label: "International Patient Summary"
      };
      var expiryDisplay = document.getElementById("share-expiry-display");
      if (expirySeconds > 0) {
        payload.exp = Math.floor(Date.now() / 1000) + expirySeconds;
        expiryDisplay.textContent = "Expiry reminder: " + new Date(payload.exp * 1000).toLocaleString() + ". The demo host may still allow access after this time.";
        expiryDisplay.hidden = false;
      } else {
        expiryDisplay.textContent = "No expiry reminder is included in this link.";
        expiryDisplay.hidden = false;
      }
      var shlink = "shlink:/" + base64url(JSON.stringify(payload));
      var viewer = "https://viewer.tcpdev.org/shlink.html#" + shlink;

      var box = document.getElementById("share-link");
      box.hidden = false;
      box.value = viewer;
      await drawQr(viewer);
      addSharingHistory(selection, expirySeconds);
      status.textContent = "Your encrypted summary link and QR code are ready. Share them with a trusted recipient.";
    }

    function loadSharingHistory() {
      try {
        var saved = sessionStorage.getItem(sharingHistoryKey);
        var parsed = saved ? JSON.parse(saved) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        return [];
      }
    }

    function addSharingHistory(selection, expirySeconds) {
      var labels = {
        problems: "Health concerns",
        allergies: "Allergies",
        medications: "Medications",
        immunizations: "Vaccinations",
        results: "Labs & Observations"
      };
      var selectedSections = Object.keys(selection).filter(function (key) {
        return selection[key];
      }).map(function (key) { return labels[key]; });
      sharingHistory.unshift({
        createdAt: new Date().toISOString(),
        sections: selectedSections,
        expirySeconds: expirySeconds
      });
      sharingHistory = sharingHistory.slice(0, 20);
      try {
        sessionStorage.setItem(sharingHistoryKey, JSON.stringify(sharingHistory));
      } catch (error) {
        // Keep the current-page history available even if session storage is unavailable.
      }
      renderSharingHistory();
    }

    function renderSharingHistory() {
      var list = document.getElementById("sharing-history-list");
      if (!list) return;
      list.textContent = "";
      if (!sharingHistory.length) {
        var empty = document.createElement("li");
        empty.className = "muted";
        empty.textContent = "No sharing links created in this session yet.";
        list.appendChild(empty);
        return;
      }
      sharingHistory.forEach(function (item) {
        var row = document.createElement("li");
        var title = document.createElement("strong");
        title.textContent = "Health summary created";
        var date = document.createElement("small");
        var created = new Date(item.createdAt);
        date.textContent = "Created: " + (Number.isNaN(created.getTime()) ? "Date unavailable" : created.toLocaleString());
        var sections = document.createElement("small");
        sections.textContent = "Included: Patient information" +
          (item.sections && item.sections.length ? ", " + item.sections.join(", ") : " only");
        var expiry = document.createElement("small");
        var expiryLabels = { 3600: "1 hour reminder", 86400: "24 hour reminder", 604800: "7 day reminder", 2592000: "30 day reminder", 0: "No expiry reminder" };
        expiry.textContent = "Expiry setting: " + (expiryLabels[item.expirySeconds] || "Custom reminder");
        row.appendChild(title);
        row.appendChild(date);
        row.appendChild(sections);
        row.appendChild(expiry);
        list.appendChild(row);
      });
    }

    function drawQr(text) {
      var holder = document.getElementById("qr");
      holder.style.display = "block";
      holder.textContent = "";
      new QRCode(holder, {
        text: text,
        width: 240,
        height: 240,
        correctLevel: QRCode.CorrectLevel.L
      });
    }

    function ipsBundle(data, selection) {
      var patient = data.patient;
      var entries = [entry(patient)];
      var problems = selection.problems ? data.problems.map(entry) : [];
      var allergies = selection.allergies ? data.allergies.map(entry) : [];
      var medications = selection.medications ? data.medications.map(entry) : [];
      var immunizations = selection.immunizations ? data.immunizations.map(entry) : [];
      var results = selection.results ? data.results.map(entry) : [];
      entries = entries.concat(problems, allergies, medications, immunizations, results);

      var composition = {
        resourceType: "Composition",
        status: "final",
        type: loinc("60591-5", "Patient summary Document"),
        subject: { reference: "urn:uuid:" + patient.id },
        date: new Date().toISOString(),
        title: "International Patient Summary",
        author: [{ display: "SMART Patient App" }],
        section: [
          section("Problems", "11450-4", problems),
          section("Allergies and intolerances", "48765-2", allergies),
          section("Medications", "10160-0", medications),
          section("Immunizations", "11369-6", immunizations),
          section("Results", "30954-2", results)
        ]
      };
      entries.unshift(entry(composition));

      return {
        resourceType: "Bundle",
        type: "document",
        timestamp: new Date().toISOString(),
        entry: entries
      };
    }

    function entry(resource) {
      if (!resource.id) resource.id = crypto.randomUUID();
      return { fullUrl: "urn:uuid:" + resource.id, resource: resource };
    }

    function section(title, code, entries) {
      var section = { title: title, code: loinc(code, title) };
      if (entries.length) {
        section.entry = entries.map(function (item) { return { reference: item.fullUrl }; });
      } else {
        section.emptyReason = { text: "No information available" };
      }
      return section;
    }

    function loinc(code, display) {
      return { coding: [{ system: "http://loinc.org", code: code, display: display }] };
    }

    function base64url(value) {
      var bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
      var binary = "";
      bytes.forEach(function (byte) { binary += String.fromCharCode(byte); });
      return btoa(binary).replace(/=+$/g, "").replace(/\+/g, "-").replace(/\//g, "_");
    }
