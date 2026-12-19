// Lab result explanations, result cards, and lab-history charts.
// Loaded by index.html; shared data maps and helper functions remain in index.html.

    // Short, plain-language descriptions for common lab tests. These explain the test,
    // not what an individual result means or what treatment a person needs.
    function patientLabExplanation(item) {
      var coding = item.code && item.code.coding || [];
      var code = (coding.filter(function (entry) {
        return entry.system === "http://loinc.org";
      })[0] || {}).code || "";

      // Use a curated patient-friendly explanation from the separate CSV when available.
      if (loincPatientExplanationMap[code]) return loincPatientExplanationMap[code];

      // General fallback from LOINC component and specimen. This is intentionally
      // conservative and does not interpret results or imply a diagnosis.
      var details = loincDetailMap[code];
      if (!details || !details.component) return "";
      var specimenNames = {
        "Bld": "blood",
        "Ser/Plas": "blood serum or plasma",
        "Ser": "blood serum",
        "Plas": "blood plasma",
        "Urine": "urine",
        "Ur": "urine",
        "CSF": "cerebrospinal fluid",
        "Body fld": "a body fluid",
        "Stool": "stool",
        "Saliva": "saliva",
        "Sweat": "sweat"
      };
      var component = details.component.replace(/\s+/g, " ").trim();
      if (!component) return "";
      var specimen = specimenNames[details.system];
      return specimen
        ? "This test measures " + component + " in " + specimen + "."
        : "This test measures " + component + ".";
    }

    function buildObservationCard(item) {
      var card = document.createElement("article");
      card.className = "lab-card";
      var line = resultLine(item);
      var top = document.createElement("div");
      top.className = "lab-card-top";
      var name = document.createElement("div");
      name.className = "lab-name";
      name.textContent = observationName(item.code);
      var codeReference = document.createElement("span");
      codeReference.className = "lab-code-reference";
      codeReference.textContent = observationCodeReference(item.code);
      name.appendChild(codeReference);
      var date = document.createElement("div");
      date.className = "lab-date";
      date.textContent = (line.dateLabel || "Date taken") + ": " + (line.date || "Date not recorded");
      top.appendChild(name);
      top.appendChild(date);
      card.appendChild(top);

      var explanation = patientLabExplanation(item);
      if (explanation) {
        var plainLanguage = document.createElement("p");
        plainLanguage.className = "lab-plain-language";
        plainLanguage.textContent = explanation;
        card.appendChild(plainLanguage);
      }

      var quantity = usDisplayQuantity(item);
      var valueLine = document.createElement("div");
      valueLine.className = "lab-value-line";
      var value = document.createElement("span");
      value.className = "lab-value";
      value.textContent = quantity ? quantity.value : (item.valueString || "Result recorded");
      valueLine.appendChild(value);
      if (quantity && quantity.unit) {
        var unit = document.createElement("span");
        unit.className = "lab-unit";
        unit.textContent = quantity.unit;
        valueLine.appendChild(unit);
      }
      card.appendChild(valueLine);

      if (item.note && item.note.length) {
        var note = document.createElement("p");
        note.className = "lab-explanation";
        note.textContent = item.note.map(function (entry) { return entry.text || ""; }).filter(Boolean).join(" ");
        if (note.textContent) card.appendChild(note);
      }
      return card;
    }

    function renderObservationList(id, items, status) {
      var list = document.getElementById(id);
      list.textContent = "";
      if (status === "unavailable") {
        var unavailable = document.createElement("li");
        unavailable.textContent = "We couldn’t load these results right now. Try again later. This does not mean there are no results.";
        list.appendChild(unavailable);
        return;
      }
      if (!items.length) {
        var empty = document.createElement("li");
        empty.textContent = "No lab results or measurements were included in the records returned for this visit. This does not mean you have never had testing.";
        list.appendChild(empty);
        return;
      }
      items.forEach(function (item) {
        var li = document.createElement("li");
        li.appendChild(buildObservationCard(item, summary && summary.patient));
        list.appendChild(li);
      });
    }

    function renderLabHistoryCharts(items, status) {
      var message = document.getElementById("lab-history-message");
      var select = document.getElementById("lab-history-select");
      var label = document.getElementById("lab-history-label");
      var area = document.getElementById("lab-history-chart-area");
      labHistoryGroups = [];
      select.textContent = "";
      area.textContent = "";
      select.hidden = true;
      label.hidden = true;
      if (status === "unavailable") {
        message.textContent = "Lab history could not be loaded, so a trend chart is not available.";
        return;
      }
      var groups = {};
      items.forEach(function (item) {
        var quantity = item.valueQuantity;
        var rawDate = item.effectiveDateTime || (item.effectivePeriod && item.effectivePeriod.start) || item.issued;
        if (!quantity || quantity.value == null || !rawDate || !Number.isFinite(Date.parse(rawDate))) return;
        var displayQuantity = usDisplayQuantity(item);
        if (!displayQuantity || !displayQuantity.unit || !/^[-+]?\d+(?:\.\d+)?$/.test(String(displayQuantity.value))) return;
        var value = Number(displayQuantity.value);
        if (!Number.isFinite(value)) return;
        var loinc = ((item.code && item.code.coding) || []).filter(function (coding) { return coding.system === "http://loinc.org"; })[0];
        var name = codeText(item.code) || "Lab result";
        var key = (loinc ? loinc.code : name.toLowerCase()) + "|" + displayQuantity.unit;
        if (!groups[key]) groups[key] = { name: name, unit: displayQuantity.unit, points: [] };
        groups[key].points.push({ date: rawDate, timestamp: Date.parse(rawDate), value: value });
      });
      labHistoryGroups = Object.keys(groups).map(function (key) {
        var group = groups[key];
        group.points.sort(function (a, b) { return a.timestamp - b.timestamp; });
        return group;
      }).filter(function (group) { return group.points.length >= 2; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (!labHistoryGroups.length) {
        message.textContent = "A trend chart will appear when at least two dated numeric results for the same test are available. Your individual results are still listed below.";
        return;
      }
      message.textContent = "Compare repeated results for the same test. Charts use the dates and values returned by your health record.";
      labHistoryGroups.forEach(function (group, index) {
        var option = document.createElement("option");
        option.value = String(index);
        option.textContent = group.name + " (" + group.points.length + " results)";
        select.appendChild(option);
      });
      if (labHistoryGroups.length > 1) { select.hidden = false; label.hidden = false; }
      renderLabHistoryChart(0);
    }

    function renderLabHistoryChart(index) {
      var area = document.getElementById("lab-history-chart-area");
      area.textContent = "";
      var group = labHistoryGroups[index];
      if (!group) return;
      var points = group.points;
      var width = 760, height = 300, left = 64, right = 24, top = 22, bottom = 62;
      var plotWidth = width - left - right, plotHeight = height - top - bottom;
      var values = points.map(function (point) { return point.value; });
      var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
      if (min === max) { min -= 1; max += 1; }
      var padding = (max - min) * 0.12;
      min -= padding; max += padding;
      function svgElement(name, attributes, parent) {
        var node = document.createElementNS("http://www.w3.org/2000/svg", name);
        Object.keys(attributes || {}).forEach(function (key) { node.setAttribute(key, attributes[key]); });
        if (parent) parent.appendChild(node);
        return node;
      }
      var svg = svgElement("svg", { viewBox: "0 0 " + width + " " + height, role: "img", "aria-label": group.name + " results over time, " + points.length + " measurements" });
      svg.classList.add("lab-history-chart");
      for (var tick = 0; tick <= 4; tick++) {
        var yValue = max - ((max - min) * tick / 4), y = top + (plotHeight * tick / 4);
        svgElement("line", { x1: left, y1: y, x2: width - right, y2: y, class: "grid-line" }, svg);
        var tickText = svgElement("text", { x: left - 10, y: y + 4, "text-anchor": "end" }, svg);
        tickText.textContent = yValue.toFixed(2);
      }
      var firstTimestamp = points[0].timestamp;
      var lastTimestamp = points[points.length - 1].timestamp;
      var dateSpan = lastTimestamp - firstTimestamp;
      var coordinates = points.map(function (point, pointIndex) {
        var x = dateSpan > 0
          ? left + plotWidth * (point.timestamp - firstTimestamp) / dateSpan
          : left + plotWidth * pointIndex / Math.max(1, points.length - 1);
        return { x: x, y: top + plotHeight * (max - point.value) / (max - min), point: point };
      });
      svgElement("polyline", { points: coordinates.map(function (point) { return point.x + "," + point.y; }).join(" "), class: "trend-line" }, svg);
      coordinates.forEach(function (coordinate, pointIndex) {
        var circle = svgElement("circle", { cx: coordinate.x, cy: coordinate.y, r: 6, class: "trend-point" }, svg);
        var title = svgElement("title", {}, circle);
        title.textContent = coordinate.point.value.toFixed(2) + " " + group.unit + " on " + formatRecordDate(coordinate.point.date);
        if (pointIndex === 0 || pointIndex === coordinates.length - 1 || points.length <= 6 || pointIndex % 2 === 0) {
          var dateLabel = svgElement("text", { x: coordinate.x, y: height - 30, "text-anchor": "middle" }, svg);
          dateLabel.textContent = new Date(coordinate.point.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" });
        }
      });
      var unitLabel = svgElement("text", { x: left, y: 14, "text-anchor": "start" }, svg);
      unitLabel.textContent = group.unit;
      var wrapper = document.createElement("div");
      wrapper.className = "lab-chart-wrap";
      wrapper.appendChild(svg);
      area.appendChild(wrapper);
      var valuesList = document.createElement("ol");
      valuesList.className = "lab-history-values";
      points.forEach(function (point) {
        var item = document.createElement("li");
        item.textContent = formatRecordDate(point.date) + ": " + point.value.toFixed(2) + " " + group.unit;
        valuesList.appendChild(item);
      });
      area.appendChild(valuesList);
    }
