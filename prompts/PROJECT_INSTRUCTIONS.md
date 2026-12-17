# Project instructions for future changes

## Project purpose

This is a patient-facing SMART on FHIR application. Its purpose is to make it easier for patients to retrieve, review, understand, and selectively share health information returned by their electronic health record.

- Repository: https://github.com/Trohrig4/Health-App
- Deployed app: https://trohrig4.github.io/Health-App/launch.html
- Sandbox: https://launch.smarthealthit.org/
- FHIR version: R4
- Hosting: GitHub Pages

## Non-negotiable technical constraints

- Keep the app as static HTML, CSS, and JavaScript files.
- Keep GitHub Pages deployment.
- Do not add React, a build step, a backend, or a new application folder.
- Keep the existing files and their roles: `launch.html` starts SMART authorization; `index.html` completes the launch, retrieves data, and displays the patient experience. Other existing files include `health.html` and `.nojekyll`.
- Continue using the FHIR JavaScript client from the CDN unless the user explicitly approves a change.
- Use FHIR R4.
- Keep FHIR access read-only. Do not add create, update, or delete operations.
- Request only the resource types needed by the app: Patient, Observation, Condition, AllergyIntolerance, MedicationRequest, and Immunization.
- Preserve the SMART authorization flow, patient context, existing scopes, redirect URI, and sharing functionality when making unrelated UI changes.
- Do not add a client secret or expose access tokens, private keys, or other secrets.

## Patient experience and display decisions

- Keep the interface patient-facing, not provider-facing.
- Use clear, plain-language labels and explanations.
- Display only the signed-in patient.
- Keep the current patient dashboard and navigation.
- Keep the top navigation as the primary way to open Home, Allergies, Health concerns, Medications, Vaccinations, Lab results, Timeline, and Share; links to expandable sections should open them automatically.
- The Share section includes a current-browser-session sharing history. Track successful link creation time, selected sections, and expiry reminder only; do not persist the actual share URL, encryption key, or health information. Clear the history on sign-out/session end; do not add FHIR requests.
- Do not add a separate dashboard quick-actions box unless the user asks for it.
- Do not add a patient-facing search feature across health records unless the user explicitly asks to restore it.
- Keep Problems, Allergies, Medications, Immunizations, Labs & Observations, and the expandable Health Timeline.
- In Labs & Observations, show a trend chart only when at least two dated numeric results for the same test and displayed unit are available. Sort chart points oldest to newest, use supported U.S. unit conversions, and keep the individual result cards visible. Do not invent missing values or reference ranges.
- Show record dates when supplied, with dates aligned on the right where the layout supports it.
- Medication cards should show available MedicationRequest status, dosage instructions or dose, route, frequency/schedule, as-needed directions, prescriber, start/end dates, and allowed refills. Omit fields not supplied by FHIR; never infer medication instructions. Keep medication data read-only.
- Sort dated records newest to oldest; put undated records after dated records.
- Round displayed numeric results to two decimal places.
- Convert supported lab and observation values to U.S. units only when both the test code and source unit are recognized. Otherwise preserve the source value and unit.
- Distinguish a successful search with no records from a failed/unavailable request. Never claim that a patient has no allergies or conditions merely because a request failed.
- Use a FHIR-provided reference range when present. A general adult range is a fallback only for supported tests and appropriate adult patients; clearly label it as a general/educational range. Do not invent ranges for unsupported tests or pediatric results.

## Patient-controlled sharing

- Preserve the patient-controlled section selection, preview, encrypted SMART Health Link creation, and QR code.
- Patient information is always included in the share.
- The patient can select Problems, Allergies, Medications, Immunizations, and Labs & Observations.
- Do not represent an unavailable section as successfully included.
- Be clear that the current sharing service is a public demonstration service. Do not recommend sharing real patient information.
- The selected expiry is currently an expiry reminder; do not claim that the demo host enforces expiry or supports server-side revocation.

## Visual design direction

- Keep the experience patient-first, welcoming, calm, and easy to understand rather than resembling a clinical provider workstation.
- Use the shared friendly blue palette established in the sign-in and dashboard redesign: deep navy, medium blue accents, pale blue surfaces, warm white, and muted slate-blue text. Maintain readable contrast and visible keyboard focus.
- Keep the sign-in transition reassuring and explain that authentication takes place through the healthcare system; do not imply the app collects or stores the patient's password.
- Show the welcome message before starting SMART authorization. Begin the redirect to the healthcare system only after the patient activates the explicit “Continue to secure sign-in” button; keep the button keyboard-accessible and show a clear connecting/error status.
- Preserve the SMART authorization flow and all existing app functionality during visual changes.

## Workflow expectations

1. Before editing, inspect the current relevant file(s) and the latest repository state.
2. Explain the proposed change briefly and keep it to one focused task.
3. Make only the requested change. Do not silently redesign unrelated parts.
4. Preserve existing working functionality and all constraints above.
5. Check JavaScript syntax/static consistency where possible.
6. Commit the change with a clear message.
7. Tell the user exactly what changed and provide the commit link.
8. Ask the user to test the deployed app before starting the next change.
9. Record the change in `CHANGELOG.md`, including whether the user has confirmed it works.

## Testing and accuracy notes

- Do not claim a feature was browser-tested unless the user has actually tested it or a browser test was performed.
- Some historical changes were confirmed by the user as working; other later changes were only statically checked. The change history marks known test feedback where available.
- The app currently requests up to 20 records per clinical resource type and does not implement full pagination.
- The app uses synthetic SMART Health IT sandbox records and is not for clinical care.
