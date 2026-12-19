// Patient dashboard, health-record sections, and timeline rendering.
// Loaded by index.html after patient-data.js and lab-results.js.

    function showSummary(data) {
      document.getElementById("signed-out").hidden = true;
      document.getElementById("record").hidden = false;
      var patient = data.patient;
      document.getElementById("patient-name").textContent = formatName(patient);
      document.getElementById("identity").textContent = [
        patient.gender || "Gender not recorded",
        patient.birthDate || "Birth date not recorded",
        formatAge(patient.birthDate)
      ].join(" · ");
      fillList("problems", sortByMostRecent(data.problems, function (item) { return item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start); }), function (item) { return datedLine(codeText(item.code), "Date recorded", item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start)); }, data.sectionStatus.problems);
      fillList("allergies", sortByMostRecent(data.allergies, function (item) { return item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start); }), function (item) { return datedLine(codeText(item.code), "Date recorded", item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start)); }, data.sectionStatus.allergies);
      fillList("medications", sortByMostRecent(data.medications, function (item) { return item.authoredOn; }), medicationLine, data.sectionStatus.medications);
      fillList("immunizations", sortByMostRecent(data.immunizations, function (item) { return item.occurrenceDateTime || item.occurrenceString; }), function (item) { return datedLine(codeText(item.vaccineCode), "Date administered", item.occurrenceDateTime || item.occurrenceString); }, data.sectionStatus.immunizations);
      renderObservationList("results", sortByMostRecent(data.results, function (item) { return item.effectiveDateTime || (item.effectivePeriod && item.effectivePeriod.start) || item.issued; }), data.sectionStatus.results);
      renderLabHistoryCharts(data.results, data.sectionStatus.results);
      renderDashboard(data);
      renderHealthTimeline(data);
    }

    function renderDashboard(data) {
      var refreshed = document.getElementById("data-refreshed");
      if (refreshed) {
        refreshed.textContent = "Information retrieved during this visit: " +
          new Date().toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) +
          ". This is when the app loaded the records, not necessarily when your health system last updated them.";
      }
      [
        ["results", data.results, data.sectionStatus.results],
        ["problems", data.problems, data.sectionStatus.problems],
        ["medications", data.medications, data.sectionStatus.medications],
        ["immunizations", data.immunizations, data.sectionStatus.immunizations],
        ["allergies", data.allergies, data.sectionStatus.allergies]
      ].forEach(function (entry) {
        var count = document.getElementById("count-" + entry[0]);
        if (entry[2] === "unavailable") count.textContent = "—";
        else count.textContent = String(entry[1].length);
      });

      var list = document.getElementById("latest-results");
      list.textContent = "";
      if (data.sectionStatus.results === "unavailable") {
        var unavailable = document.createElement("li");
        unavailable.className = "muted";
        unavailable.textContent = "We couldn’t load your lab results right now. Try again later. This does not mean there are no results.";
        list.appendChild(unavailable);
        return;
      }
      var latest = sortByMostRecent(data.results, function (item) {
        return item.effectiveDateTime || (item.effectivePeriod && item.effectivePeriod.start) || item.issued;
      }).slice(0, 3);
      if (!latest.length) {
        var empty = document.createElement("li");
        empty.className = "muted";
        empty.textContent = "No lab results were included in the records returned for this visit.";
        list.appendChild(empty);
        return;
      }
      latest.forEach(function (item) {
        var li = document.createElement("li");
        li.appendChild(buildObservationCard(item, summary && summary.patient));
        list.appendChild(li);
      });
    }


    function renderHealthTimeline(data) {
      var events = [];
      function addRecords(items, type, getDate, getLabel) {
        items.forEach(function (item) {
          var rawDate = getDate(item);
          events.push({
            type: type,
            label: getLabel(item),
            rawDate: rawDate || "",
            timestamp: rawDate ? Date.parse(rawDate) : NaN
          });
        });
      }
      addRecords(data.problems, "Health concern", function (item) {
        return item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start);
      }, function (item) { return codeText(item.code) || "Health concern"; });
      addRecords(data.allergies, "Allergy", function (item) {
        return item.recordedDate || item.onsetDateTime || (item.onsetPeriod && item.onsetPeriod.start);
      }, function (item) { return codeText(item.code) || "Allergy record"; });
      addRecords(data.medications, "Medication", function (item) {
        return item.authoredOn;
      }, function (item) { return medicationName(item); });
      addRecords(data.immunizations, "Vaccination", function (item) {
        return item.occurrenceDateTime || item.occurrenceString;
      }, function (item) { return codeText(item.vaccineCode) || "Vaccination"; });
      addRecords(data.results, "Lab or measurement", function (item) {
        return item.effectiveDateTime || (item.effectivePeriod && item.effectivePeriod.start) || item.issued;
      }, function (item) {
        var result = resultLine(item);
        return result.name || "Lab or measurement";
      });

      events.sort(function (a, b) {
        var aHasDate = Number.isFinite(a.timestamp);
        var bHasDate = Number.isFinite(b.timestamp);
        if (aHasDate && bHasDate) return b.timestamp - a.timestamp;
        if (aHasDate) return -1;
        if (bHasDate) return 1;
        return a.type.localeCompare(b.type);
      });

      var list = document.getElementById("timeline-list");
      list.textContent = "";
      var statuses = ["problems", "allergies", "medications", "immunizations", "results"];
      var hasUnavailable = statuses.some(function (key) { return data.sectionStatus[key] === "unavailable"; });
      if (hasUnavailable) {
        var notice = document.createElement("li");
        notice.className = "muted";
        notice.textContent = "Some parts of your health history could not be loaded, so this timeline may be incomplete.";
        list.appendChild(notice);
      }
      if (!events.length) {
        var empty = document.createElement("li");
        empty.className = "muted";
        empty.textContent = "No health history items were returned for the sections that loaded.";
        list.appendChild(empty);
        return;
      }
      events.forEach(function (event) {
        var li = document.createElement("li");
        var row = document.createElement("div");
        row.className = "timeline-row";
        var main = document.createElement("div");
        main.className = "timeline-main";
        var type = document.createElement("span");
        type.className = "timeline-type";
        type.textContent = event.type;
        var label = document.createElement("strong");
        label.textContent = event.label;
        main.appendChild(type);
        main.appendChild(label);
        var date = document.createElement("span");
        date.className = "timeline-date";
        date.textContent = event.rawDate ? formatRecordDate(event.rawDate) : "Date not recorded";
        row.appendChild(main);
        row.appendChild(date);
        li.appendChild(row);
        list.appendChild(li);
      });
    }

    // Sort newest first; records without a usable date stay at the bottom.
    function sortByMostRecent(items, getDate) {
      return items.map(function (item, index) {
        var rawDate = getDate(item);
        var timestamp = rawDate ? Date.parse(rawDate) : NaN;
        return { item: item, index: index, timestamp: timestamp };
      }).sort(function (a, b) {
        var aHasDate = Number.isFinite(a.timestamp);
        var bHasDate = Number.isFinite(b.timestamp);
        if (aHasDate && bHasDate) return b.timestamp - a.timestamp || a.index - b.index;
        if (aHasDate) return -1;
        if (bHasDate) return 1;
        return a.index - b.index;
      }).map(function (entry) { return entry.item; });
    }

    function fillList(id, items, label, status) {
      var list = document.getElementById(id);
      list.textContent = "";
      if (status === "unavailable") {
        var unavailable = document.createElement("li");
        unavailable.textContent = "We couldn’t load this section right now. Try again later or ask your healthcare team for this information. It does not mean there are no records.";
        list.appendChild(unavailable);
        return;
      }
      if (!items.length) {
        var empty = document.createElement("li");
        var emptyMessages = {
          problems: "No health concerns were included in the records returned here. This does not confirm that you have no health conditions.",
          allergies: "No allergy information was included in the records returned here. This does not confirm that you have no allergies.",
          medications: "No medication records were included in the records returned here. Check with your care team or pharmacy if you need a current medication list.",
          immunizations: "No vaccination records were included in the records returned here. This does not confirm that you have not received vaccinations."
        };
        empty.textContent = emptyMessages[id] || "No information for this section was included in the records returned here. This does not confirm that no records exist.";
        list.appendChild(empty);
        return;
      }
      items.forEach(function (item) {
        var li = document.createElement("li");
        var content = label(item);
        if (content && typeof content === "object") {
          var row = document.createElement("div");
          row.className = "record-row";
          var main = document.createElement("span");
          main.className = "record-row-main";
          main.textContent = content.name || "Unnamed";
          if (content.detail) {
            var detail = document.createElement("span");
            detail.className = "record-detail";
            detail.textContent = content.detail;
            main.appendChild(detail);
          }
          var date = document.createElement("span");
          date.className = "record-date";
          date.textContent = (content.dateLabel || "Date") + ": " + (content.date || "Date not recorded");
          row.appendChild(main);
          row.appendChild(date);
          li.appendChild(row);
        } else {
          li.textContent = content || "Unnamed";
        }
        list.appendChild(li);
      });
    }
