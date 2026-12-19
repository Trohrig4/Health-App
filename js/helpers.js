// Shared formatting and FHIR display helpers used by the dashboard and sharing modules.
// LOINC lookup maps are initialized by index.html before patient data is rendered.

    function codeText(codeable) {
      if (!codeable) return "";
      if (codeable.text) return codeable.text;
      var coding = (codeable.coding || [])[0];
      return (coding && (coding.display || coding.code)) || "";
    }

    // LOINC names are loaded from the local CSV file in the repository.
    // This avoids hardcoding individual LOINC codes in the application.
    var loincNameMap = Object.create(null);
    var loincDetailMap = Object.create(null);
    var loincPatientExplanationMap = Object.create(null);

    function loadLoincReference() {
      return fetch("./loinc-reference.csv")
        .then(function (response) {
          if (!response.ok) throw new Error("LOINC reference file could not be loaded.");
          return response.text();
        })
        .then(function (csv) {
          var lines = csv.split(/\r?\n/);
          if (!lines.length) return;
          var headers = parseLoincCsvLine(lines[0]).map(function (header) { return header.trim(); });
          var codeIndex = headers.indexOf("LOINC_NUM");
          var componentIndex = headers.indexOf("COMPONENT");
          var propertyIndex = headers.indexOf("PROPERTY");
          var systemIndex = headers.indexOf("SYSTEM");
          var nameIndex = headers.indexOf("LONG_COMMON_NAME");

          lines.slice(1).forEach(function (line) {
            if (!line) return;
            var fields = parseLoincCsvLine(line);
            var code = codeIndex >= 0 ? (fields[codeIndex] || "").trim() : "";
            if (!code) return;
            var commonName = nameIndex >= 0 ? (fields[nameIndex] || "").trim() : "";
            var component = componentIndex >= 0 ? (fields[componentIndex] || "").trim() : "";
            var property = propertyIndex >= 0 ? (fields[propertyIndex] || "").trim() : "";
            var system = systemIndex >= 0 ? (fields[systemIndex] || "").trim() : "";
            if (commonName) loincNameMap[code] = commonName;
            loincDetailMap[code] = { component: component, property: property, system: system };
          });
        })
        .catch(function (error) {
          console.warn("LOINC reference lookup is unavailable; using FHIR-provided names when possible.", error);
        });
    }

    // Handle quoted CSV fields, including commas and escaped quotation marks.
    function loadPatientExplanations() {
      return fetch("./loinc-patient-explanations.csv")
        .then(function (response) {
          if (!response.ok) throw new Error("Patient-friendly LOINC explanations could not be loaded.");
          return response.text();
        })
        .then(function (csv) {
          var lines = csv.split(/\r?\n/);
          if (!lines.length) return;
          var headers = parseLoincCsvLine(lines[0]).map(function (header) { return header.trim(); });
          var codeIndex = headers.indexOf("LOINC_NUM");
          var explanationIndex = headers.indexOf("PATIENT_FRIENDLY_EXPLANATION");

          lines.slice(1).forEach(function (line) {
            if (!line) return;
            var fields = parseLoincCsvLine(line);
            var code = codeIndex >= 0 ? (fields[codeIndex] || "").trim() : "";
            var explanation = explanationIndex >= 0 ? (fields[explanationIndex] || "").trim() : "";
            if (code && explanation) loincPatientExplanationMap[code] = explanation;
          });
        })
        .catch(function (error) {
          console.warn("Patient-friendly LOINC explanations are unavailable; using the general explanation when possible.", error);
        });
    }

    function parseLoincCsvLine(line) {
      var fields = [];
      var value = "";
      var inQuotes = false;
      for (var i = 0; i < line.length; i += 1) {
        var character = line[i];
        if (character === '"') {
          if (inQuotes && line[i + 1] === '"') {
            value += '"';
            i += 1;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (character === "," && !inQuotes) {
          fields.push(value);
          value = "";
        } else {
          value += character;
        }
      }
      fields.push(value);
      return fields;
    }

    // Prefer an explicit FHIR display, then the local LOINC common name.
    function observationName(codeable) {
      if (!codeable) return "Test name unavailable";
      if (codeable.text && codeable.text.trim()) return codeable.text.trim();

      var codings = Array.isArray(codeable.coding) ? codeable.coding : [];
      var loinc = codings.filter(function (coding) {
        return coding.system === "http://loinc.org";
      })[0];

      if (loinc && loinc.code && loincNameMap[loinc.code]) {
        return loincNameMap[loinc.code];
      }

      var displayedCoding = codings.filter(function (coding) {
        return coding.display && coding.display.trim() &&
          coding.display.trim() !== String(coding.code || "").trim();
      })[0];
      return displayedCoding ? displayedCoding.display.trim() : "Test name unavailable";
    }

    function observationCodeReference(codeable) {
      var codings = codeable && Array.isArray(codeable.coding) ? codeable.coding : [];
      var references = codings.filter(function (coding) {
        return coding.code;
      }).map(function (coding) {
        var systemName = coding.system === "http://loinc.org" ? "LOINC" : (coding.system || "code system");
        return systemName + ": " + coding.code;
      });
      return references.length ? "FHIR code reference: " + references.join("; ") : "FHIR code reference unavailable";
    }

    function medicationName(resource) {
      return codeText(resource.medicationCodeableConcept)
        || (resource.medicationReference && resource.medicationReference.display)
        || "Medication";
    }

    function medicationLine(resource) {
      var validity = resource.dispenseRequest && resource.dispenseRequest.validityPeriod;
      var details = [];
      var dosage = (resource.dosageInstruction || [])[0];
      var statusLabels = {
        active: "Active",
        "on-hold": "On hold",
        cancelled: "Cancelled",
        completed: "Completed",
        "entered-in-error": "Entered in error",
        stopped: "Stopped",
        draft: "Draft",
        unknown: "Status unknown"
      };

      if (resource.status) details.push("Status: " + (statusLabels[resource.status] || resource.status));
      if (dosage) {
        if (dosage.text) {
          details.push("Instructions: " + dosage.text);
        } else {
          var dose = (dosage.doseAndRate || []).map(function (entry) {
            var quantity = entry.doseQuantity;
            if (!quantity || quantity.value == null) return "";
            return quantity.value + " " + (quantity.unit || quantity.code || "");
          }).filter(Boolean)[0];
          if (dose) details.push("Dose: " + dose);
          var route = codeText(dosage.route);
          if (route) details.push("How to take: " + route);
          var timing = dosage.timing && dosage.timing.repeat;
          if (timing) {
            var frequency = timing.frequency;
            var period = timing.period;
            var periodUnit = timing.periodUnit;
            if (frequency && period && periodUnit) {
              details.push("Schedule: " + frequency + " time(s) every " + period + " " + periodUnit);
            } else if (frequency && periodUnit) {
              details.push("Schedule: " + frequency + " time(s) per " + periodUnit);
            }
          }
          if (dosage.asNeededBoolean === true) details.push("Take as needed");
          else if (dosage.asNeededCodeableConcept) details.push("As needed: " + codeText(dosage.asNeededCodeableConcept));
        }
      }
      if (resource.requester && resource.requester.display) details.push("Prescribed by: " + resource.requester.display);
      if (validity && validity.start) details.push("Start: " + formatRecordDate(validity.start));
      if (validity && validity.end) details.push("End: " + formatRecordDate(validity.end));
      var dispense = resource.dispenseRequest;
      if (dispense && dispense.numberOfRepeatsAllowed != null) {
        details.push("Refills allowed: " + dispense.numberOfRepeatsAllowed);
      }
      return {
        name: medicationName(resource),
        detail: details.join(" · "),
        dateLabel: "Date prescribed",
        date: formatRecordDate(resource.authoredOn)
      };
    }

    function datedLine(name, label, value) {
      return { name: name || "Unnamed", dateLabel: label, date: formatRecordDate(value) };
    }

    function formatRecordDate(value) {
      if (!value) return "Date not recorded";
      // FHIR date values have no time zone; parse them as calendar dates to avoid shifting a day.
      if (/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) {
        var parts = value.split("-");
        return parts[1] + "/" + parts[2] + "/" + parts[0];
      }
      var date = new Date(value);
      if (isNaN(date.getTime())) return value;
      var options = value.indexOf("T") >= 0
        ? { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
        : { year: "numeric", month: "short", day: "numeric" };
      return date.toLocaleString(undefined, options);
    }

    // Display common measurements in U.S. clinical units. Convert only when
    // both the LOINC test and source unit are recognized; otherwise preserve the FHIR value.
    function usDisplayQuantity(resource) {
      var quantity = resource.valueQuantity;
      if (!quantity || quantity.value == null) return null;
      var value = Number(quantity.value);
      if (!Number.isFinite(value)) return { value: quantity.value, unit: quantity.unit || "" };

      var coding = resource.code && resource.code.coding || [];
      var loincCode = (coding.filter(function (item) { return item.system === "http://loinc.org"; })[0] || {}).code || "";
      var unitCode = quantity.code || quantity.unit || "";
      var unit = quantity.unit || unitCode;
      var converted = value;
      var targetUnit = unit;

      // Glucose: mmol/L to mg/dL.
      if (["2345-7", "2339-0", "1558-6"].indexOf(loincCode) >= 0 && /^(mmol\/L|mmol\/l)$/.test(unitCode)) {
        converted = value * 18.0182; targetUnit = "mg/dL";
      // Total, HDL, and LDL cholesterol: mmol/L to mg/dL.
      } else if (["2093-3", "2085-9", "13457-7"].indexOf(loincCode) >= 0 && /^(mmol\/L|mmol\/l)$/.test(unitCode)) {
        converted = value * 38.67; targetUnit = "mg/dL";
      // Triglycerides: mmol/L to mg/dL.
      } else if (loincCode === "2571-8" && /^(mmol\/L|mmol\/l)$/.test(unitCode)) {
        converted = value * 88.57; targetUnit = "mg/dL";
      // Creatinine: umol/L to mg/dL.
      } else if (loincCode === "2160-0" && /^(umol\/L|µmol\/L|μmol\/L)$/.test(unitCode)) {
        converted = value / 88.4; targetUnit = "mg/dL";
      // Hemoglobin A1c: IFCC mmol/mol to U.S. NGSP percent.
      } else if (loincCode === "4548-4" && /^(mmol\/mol)$/.test(unitCode)) {
        converted = (0.09148 * value) + 2.152; targetUnit = "%";
      // Body weight: kilograms to pounds.
      } else if (loincCode === "29463-7" && /^(kg)$/.test(unitCode)) {
        converted = value * 2.2046226218; targetUnit = "lb";
      // Body height: centimeters to feet and inches.
      } else if (loincCode === "8302-2" && /^(cm)$/.test(unitCode)) {
        var totalInches = value / 2.54;
        var feet = Math.floor(totalInches / 12);
        var inches = totalInches - feet * 12;
        return { value: feet + " ft " + inches.toFixed(2) + " in", unit: "" };
      // Body temperature: Celsius to Fahrenheit.
      } else if (loincCode === "8310-5" && /^(Cel|°C|C)$/.test(unitCode)) {
        converted = (value * 9 / 5) + 32; targetUnit = "°F";
      }

      return { value: converted.toFixed(2), unit: targetUnit };
    }

    function resultLine(resource) {
      var name = observationName(resource.code);
      var quantity = usDisplayQuantity(resource);
      var value = name;
      if (quantity) {
        value += ": " + quantity.value + (quantity.unit ? " " + quantity.unit : "");
      } else if (resource.valueString) {
        value += ": " + resource.valueString;
      }
      var taken = resource.effectiveDateTime || (resource.effectivePeriod && resource.effectivePeriod.start) || resource.issued;
      return datedLine(value, "Date taken", taken);
    }

    function formatName(patient) {
      var names = Array.isArray(patient.name) ? patient.name : [];
      var name = names.filter(function (item) { return item.use === "official"; })[0] || names[0];
      if (!name) return "Name not recorded";
      if (name.text) return name.text;
      var given = Array.isArray(name.given) ? name.given.join(" ") : "";
      return (given + " " + (name.family || "")).trim() || "Name not recorded";
    }

    function formatAge(birthDate) {
      if (!birthDate) return "age not recorded";
      var parts = birthDate.split("-");
      var year = Number(parts[0]);
      var month = Number(parts[1] || 1) - 1;
      var day = Number(parts[2] || 1);
      var today = new Date();
      var age = today.getFullYear() - year;
      if (today.getMonth() < month || (today.getMonth() === month && today.getDate() < day)) age -= 1;
      return age + " years";
    }
