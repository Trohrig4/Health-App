// SMART authorization return and patient FHIR data retrieval.
// Loaded by index.html. Display and formatting functions remain in index.html.

// Start the SMART session, load reference data, then retrieve the patient's records.
function initializePatientData(options) {
  FHIR.oauth2.ready()
    .then(function (client) {
      // Load the local LOINC reference before displaying Observation results.
      // If either file is unavailable, continue using the available FHIR data.
      return Promise.all([
        options.loadLoincReference(),
        options.loadPatientExplanations()
      ]).then(function () { return client; });
    })
    .then(loadSummary)
    .then(options.onLoaded)
    .catch(function (error) {
      if (options.cameBackFromAuth) options.onError(error);
    });
}

// The sandbox does not implement Patient/$summary. These reads are the
// sections of an International Patient Summary, scoped to the signed-in patient.
function loadSummary(client) {
  var id = client.patient.id;
  return Promise.all([
    client.patient.read(),
    search(client, "Condition", id),
    search(client, "AllergyIntolerance", id),
    search(client, "MedicationRequest", id),
    search(client, "Immunization", id),
    search(client, "Observation", id)
  ]).then(function (rows) {
    summary = {
      patient: rows[0],
      problems: rows[1].items,
      allergies: rows[2].items,
      medications: rows[3].items,
      immunizations: rows[4].items,
      results: rows[5].items,
      sectionStatus: {
        problems: rows[1].status,
        allergies: rows[2].status,
        medications: rows[3].status,
        immunizations: rows[4].status,
        results: rows[5].status
      }
    };
    return summary;
  });
}

// Keep a successful empty search distinct from a failed or unavailable search.
function search(client, type, patientId) {
  return client.request(type + "?patient=" + encodeURIComponent(patientId) + "&_count=20")
    .then(function (bundle) {
      if (!bundle || bundle.resourceType !== "Bundle") {
        throw new Error("The server did not return a FHIR Bundle.");
      }
      var items = ((bundle.entry) || [])
        .map(function (entry) { return entry.resource; })
        .filter(Boolean);
      return { items: items, status: items.length ? "loaded" : "empty" };
    })
    .catch(function (error) {
      // Do not turn request failures into empty result sets.
      return { items: [], status: "unavailable", error: error };
    });
}
