# Health-App change history

This is a chronological record reconstructed from the repository's Git commit history and the project conversation. The commit links point to the corresponding repository commits. Some early commits came from the starter repository or earlier project work; where the commit message is vague, the description is limited to what can be established.

## Project baseline and SMART connection

### 1. Initial repository — 2026-11-09
- **Commit:** [4729e72](https://github.com/Trohrig4/Health-App/commit/4729e72bb1283a7931e622acb68b7f6dbb9d4ba6)
- Initial repository commit.

### 2. Initial code load — 2026-11-09
- **Commit:** [5f6f9a6](https://github.com/Trohrig4/Health-App/commit/5f6f9a634b356b062b8daf951a72f49c58b91afc)
- Loaded the initial application code into the repository.

### 3. Health-check page update — 2026-11-12
- **Commit:** [ead7391](https://github.com/Trohrig4/Health-App/commit/ead7391002ef4cef887f8f8b73638156f30ffc38)
- Updated the health-check message. This was an early repository/hosting check, not a patient-facing feature.

### 4. Additional early repository change — 2026-11-12
- **Commit:** [0aced60](https://github.com/Trohrig4/Health-App/commit/0aced60e42f4fa938ee8391579134e2db95fc7a7)
- Commit message was only "commit change"; exact change is not described by the commit title.

### 5. Connect patient app to SMART sandbox — 2026-11-16
- **Commit:** [e7af5e1](https://github.com/Trohrig4/Health-App/commit/e7af5e1a2879ae3c4ddbaacbf0b607c29189ec99)
- Connected the patient app to the SMART sandbox so signing in could display the Patient record.

### Additional early prompt update — 2026-11-23
- **Commit:** [96bdbdf](https://github.com/Trohrig4/Health-App/commit/96bdbdfec216b015577d15246972399f9ddf1f71)
- Updated a prompt-related repository file. The commit title is only "update prompt", so the exact prompt text change is not described in the commit message.

### 6. Add patient-launch page — 2026-11-27
- **Commit:** [e0e8cca](https://github.com/Trohrig4/Health-App/commit/e0e8cca65e)
- Added `launch.html` to begin patient selection/sign-in and start the SMART launch flow.

### 7. Intermediate index updates — 2026-11-29
- **Commits:** [6f3d8b5](https://github.com/Trohrig4/Health-App/commit/6f3d8b5628), [95467a6](https://github.com/Trohrig4/Health-App/commit/95467a6e59), [f5a8928](https://github.com/Trohrig4/Health-App/commit/f5a8928e73)
- These commits updated `index.html` during the early patient-app implementation. Their commit titles do not describe the individual changes in enough detail to document them more specifically.

### 8. Request Observation read permission — 2026-11-29
- **Commit:** [36b8833](https://github.com/Trohrig4/Health-App/commit/36b8833b681af61e10a94995e280bd37b8a752ea)
- Added the Observation read scope so the app could request laboratory results and measurements.

### 9. Display recent patient observations — 2026-11-29
- **Commit:** [052109c](https://github.com/Trohrig4/Health-App/commit/052109c74f)
- Added display of recent Observation resources for the signed-in patient.

### 10. Fix Observation matching and date handling — 2026-11-29
- **Commit:** [6f728bc](https://github.com/Trohrig4/Health-App/commit/6f728bce1b)
- Improved how Observation resources were matched to the patient and how observation dates were handled.

### 11. Correct age calculation for January birthdays — 2026-11-29
- **Commit:** [85fcea5](https://github.com/Trohrig4/Health-App/commit/85fcea5dba)
- Fixed age validation/calculation around January birthdays.

### 12. Round Observation results — 2026-11-29
- **Commit:** [b75dae9](https://github.com/Trohrig4/Health-App/commit/b75dae9400)
- Rounded displayed numeric Observation results to two decimal places.

### 13. Improve patient record UI and add general result ranges — 2026-11-29
- **Commit:** [268b36d](https://github.com/Trohrig4/Health-App/commit/268b36df08)
- Improved the patient record interface and introduced general result-range display.

### 14. Handle missing status and UCUM blood-pressure units — 2026-11-29
- **Commit:** [5c1da11](https://github.com/Trohrig4/Health-App/commit/5c1da115ee)
- Improved handling of missing Observation status and UCUM blood-pressure units.

### 15. Format blood pressure — 2026-11-29
- **Commit:** [3c82576](https://github.com/Trohrig4/Health-App/commit/3c82576346)
- Displayed blood pressure as systolic/diastolic with a single unit, for example `120/80 mmHg`.

### 16. Redesign patient profile — 2026-11-29
- **Commit:** [499bdad](https://github.com/Trohrig4/Health-App/commit/499bdad8f1)
- Redesigned the patient profile section.

### 17. Keep sign-out visible while scrolling — 2026-11-29
- **Commit:** [cc80429](https://github.com/Trohrig4/Health-App/commit/cc80429e91)
- Made the sign-out control remain visible while scrolling.

### 18. Improve patient sign-in page — 2026-11-29
- **Commit:** [862f4a0](https://github.com/Trohrig4/Health-App/commit/862f4a01ce)
- Improved the sign-in page design.

## Sharing and project direction

### 19. Add International Patient Summary and SMART Health Link — 2026-12-01
- **Commit:** [c0f9658](https://github.com/Trohrig4/Health-App/commit/c0f965892c)
- Added the International Patient Summary (IPS) and SMART Health Link sharing work. The feature supports preparing a patient summary for sharing.

### 20. Reset Health-App to match Smart-App — 2026-12-01
- **Commit:** [7171b6b](https://github.com/Trohrig4/Health-App/commit/7171b6b002)
- Reset/synchronized the Health-App code toward the Smart-App baseline as requested before continuing development in smaller steps.

### 21. Provider-style patient record layout — 2026-12-08
- **Commit:** [b7679f6](https://github.com/Trohrig4/Health-App/commit/b7679f6235)
- A provider-style record layout was explored during the project. This was an intermediate direction; the project later returned to a patient-facing interface.

### 22. Display dates for clinical records — 2026-12-08
- **Commit:** [2591d7d](https://github.com/Trohrig4/Health-App/commit/2591d7d95e)
- Added dates for relevant clinical records.

### 23. Align clinical record dates to the right — 2026-12-08
- **Commit:** [45f20b5](https://github.com/Trohrig4/Health-App/commit/45f20b5c53)
- Moved record dates to the right side of the layout.

### 24. Use a two-column record layout — 2026-12-08
- **Commit:** [45561a4](https://github.com/Trohrig4/Health-App/commit/45561a4335)
- Arranged record information on the left and dates on the right.

### 25. Sort records newest first and format decimals — 2026-12-08
- **Commit:** [1b72780](https://github.com/Trohrig4/Health-App/commit/1b72780891)
- Sorted clinical records from newest to oldest and formatted displayed lab decimals.

## Return to a patient-facing app and sharing improvements

### 26. Make health summary and sharing UI patient-facing — 2026-12-16
- **Commit:** [5c349e8](https://github.com/Trohrig4/Health-App/commit/5c349e8f9943d7af019b55e5061b90472070a281)
- Reworded the interface for patients: patient-facing health portal language, clearer sharing text, and a more understandable sign-in/share experience.

### 27. Add patient-controlled sharing sections — 2026-12-16
- **Commit:** [fd2913e](https://github.com/Trohrig4/Health-App/commit/fd2913e69a)
- Added patient selection for Problems, Allergies, Medications, Immunizations, and Labs & Observations. Patient information remains included automatically.

### 28. Preview selected information before sharing — 2026-12-16
- **Commit:** [b1146a6](https://github.com/Trohrig4/Health-App/commit/b1146a63216bcd81ecac2d829f09efe7d6a7e4fe)
- Added a preview showing the patient, selected sections, record counts, records, and dates before a share link is created.

### 29. Add SMART Health Link expiry reminder — 2026-12-16
- **Commit:** [817219c](https://github.com/Trohrig4/Health-App/commit/817219cc8c489f662bdf6d7bd6f9ff6acc8d6dbc)
- Added expiry reminder choices: 1 hour, 24 hours, 7 days, 30 days, or no expiry reminder. The interface explains that the demonstration host may not enforce expiration or revoke access.

### 30. Distinguish unavailable data from empty results — 2026-12-16
- **Commit:** [387e8c2](https://github.com/Trohrig4/Health-App/commit/387e8c261b3ce439a513bdcf53c00af7f9d143cb)
- Changed data retrieval and display so a successful search with no records is different from a failed/unavailable request.
- Added section status tracking and messages for unavailable information.
- The share workflow blocks sharing a selected section that could not be loaded.

### 31. Display supported measurements in U.S. units — 2026-12-16
- **Commit:** [a40c742](https://github.com/Trohrig4/Health-App/commit/a40c742339)
- Added conversions for supported tests and units, including glucose, cholesterol, triglycerides, creatinine, HbA1c, weight, height, and temperature. Blood pressure remains in mmHg. Unrecognized units are left unchanged.

### 32. Rewrite README for credential requirements — 2026-12-16
- **Commit:** [8f26c5f](https://github.com/Trohrig4/Health-App/commit/8f26c5fd251904ab69e8b55abac97e99476fb5a1)
- Rewrote the README with a project overview, launch instructions, FHIR resources, SMART workflow, data handling, sharing, limitations, and assignment requirement sections.

## Patient dashboard and lab-result improvements

### 33. Redesign patient home page as a health dashboard — 2026-12-16
- **Commit:** [f0cc22c](https://github.com/Trohrig4/Health-App/commit/f0cc22c38a8f686ff87e8b194346f2d832c6f21d)
- Added a welcome area, patient identity, overview cards, latest lab results, patient-friendly labels, and sharing introduction.
- Existing SMART/FHIR and sharing behavior was preserved. User reported that the dashboard looked good.

### 34. Add patient records navigation and health timeline — 2026-12-16
- **Commit:** [129d253](https://github.com/Trohrig4/Health-App/commit/129d2539ace533f2c0084de8b16e153dd2b74fa9)
- Added Home, My records, Health timeline, and Share navigation.
- Combined problems, allergies, medications, immunizations, and observations into a timeline sorted newest first, with dates displayed on the right where available.

### 35. Make the health timeline expandable — 2026-12-16
- **Commit:** [4a66d74](https://github.com/Trohrig4/Health-App/commit/4a66d742aaedfde56b72f44167b078cb37e7ffd6)
- Changed the timeline into an expandable card.

### 36. Open expandable sections from dashboard navigation — 2026-12-16
- **Commit:** [d8ec0d0](https://github.com/Trohrig4/Health-App/commit/d8ec0d06953363ccf072250e44a40779116d4847)
- Updated navigation so selecting a link to an expandable section opens that section automatically. User confirmed it worked.

### 37. Add patient-friendly visual lab cards — 2026-12-16
- **Commit:** [84e949c](https://github.com/Trohrig4/Health-App/commit/84e949c84e1705d3e9c3dde4cdd24a83757f6a2d)
- Added lab cards with test name, value, unit, date, and a reference range when the FHIR record provides one.
- Displays Within, Below, or Above only when a usable numeric range exists. Does not invent a range when one is not available.

### 38. Add demographic-aware general lab reference ranges — 2026-12-16
- **Commit:** [1e4d743](https://github.com/Trohrig4/Health-App/commit/1e4d743400)
- Added patient-age-aware fallback range logic for supported adult tests. FHIR-provided ranges take priority; pediatric results do not receive the general adult fallback.

### 39. Clarify estimated adult lab reference ranges — 2026-12-16
- **Commit:** [d205d58](https://github.com/Trohrig4/Health-App/commit/d205d58abd)
- Expanded and clarified supported general adult ranges and labeled them as estimates rather than lab-provided ranges.

### 40. Add a temporary patient lab inventory export — 2026-12-16
- **Commit:** [ec73a2a](https://github.com/Trohrig4/Health-App/commit/ec73a2a169)
- Temporarily added a button to download the currently loaded patient's Patient and Observation data as JSON so the available tests could be reviewed.

### 41. Expand adult ranges using Abdul's lab inventory — 2026-12-16
- **Commit:** [ad7cb1a](https://github.com/Trohrig4/Health-App/commit/ad7cb1a730567fc57d05c7c0991de8ec7a9e2fa9)
- Reviewed the uploaded inventory for the selected sample patient, Abdul Koepp, and added supported adult ranges for additional results such as RDW-SD, MPV, triglycerides, HDL, LDL, platelets, and BMI.
- Did not add a range for PDW because a reliable general range was not established. BMI was treated as an adult screening category, not a laboratory reference interval.

### 42. Improve patient-friendly explanations and accessibility — 2026-12-16
- **Commit:** [610bce4](https://github.com/Trohrig4/Health-App/commit/610bce42e6e3cc5b26762f55eb05257e88893e66)
- Added plain-language explanations for common lab tests, clearer range context and no-range messages, improved empty/unavailable messages, a sharing explainer, and accessibility/readability improvements such as focus outlines and mobile touch targets.

### 43. Remove temporary lab inventory download — 2026-12-16
- **Commit:** [405e695](https://github.com/Trohrig4/Health-App/commit/405e69581cb7f53bd88026c3f7d37a8e37e29655)
- Removed the temporary Lab Inventory download button, explanatory text, status element, export function, and event listener. Kept the lab results and reference-range functionality.

## README improvements

### 44. Clarify patient-friendly purpose and easy access to results — 2026-12-16
- **Commit:** [003826b](https://github.com/Trohrig4/Health-App/commit/003826b573c8b49c0beb015b7b225054dfffd1f3)
- Updated the README title and introduction to emphasize easy patient access to health results and selected sharing with healthcare professionals.

### 45. Update README requirement and launch explanations — 2026-12-16
- **Commit:** [3c4d9d7](https://github.com/Trohrig4/Health-App/commit/3c4d9d77a4337b5123385003b52fecc001741088)
- Updated the README content following the patient-facing purpose changes.

### 46. Make README explanations clearer and more patient-focused — 2026-12-16
- **Commit:** [b1cc2f2](https://github.com/Trohrig4/Health-App/commit/b1cc2f245b264989a3917855d3c78138b8c0bf07)
- Simplified explanations of FHIR, SMART authorization, scopes, access tokens, missing data, encryption, and the patient sharing workflow while retaining assignment details.


### 47. Remove reference ranges from patient lab results — 2026-12-16
- **Commit:** [8481cbb](https://github.com/Trohrig4/Health-App/commit/8481cbbcb7a551b521d6396b1c801b09dbe2e479)
- Removed lab-provided and estimated adult reference ranges from the patient-facing dashboard and result cards.
- Removed range status labels, range bars, and related explanatory messages/calculations.
- Kept lab names, measured results, supported U.S. units, dates, plain-language test explanations, and notes supplied with an Observation.
- The original FHIR Observation data is still retrieved; this change affects what the patient-facing app displays, not the source record or the sharing payload.
- **Testing:** Static source review completed; browser testing is pending user confirmation.



### 48. Improve the patient home dashboard with record counts, retrieval time, and quick actions — 2026-12-16
- **Commit:** [965abab](https://github.com/Trohrig4/Health-App/commit/965abab7df2988f150ac71e3b097fdc6eb573f03)
- Added a Health concerns count to the dashboard overview.
- Added quick links to My records, Health timeline, and Share.
- Added a timestamp showing when the app retrieved the records during the current visit, with a clear note that this is not necessarily the health system's last update time.
- Preserved the existing SMART authorization, FHIR requests, lab result display, timeline, and sharing workflow.
- **Testing:** Static source review completed; browser testing is pending user confirmation.



### 49. Add search across loaded patient health records — 2026-12-16
- **Commit:** [c2f3c63](https://github.com/Trohrig4/Health-App/commit/c2f3c63da1062074d7de5b538058dbd1ba76efbb)
- Added a patient-facing search field covering health concerns, allergies, medications, vaccinations, lab results, and measurements.
- Search filters the records already loaded for the signed-in patient; it does not issue additional FHIR requests.
- Results are sorted newest first when dates are available and retain record type, details, and dates.
- Clearly reports when some record sections were unavailable, so missing results are not mistaken for an empty health history.
- **Testing:** JavaScript parse check and static source review passed; browser testing is pending user confirmation.


---

## Current implementation summary

At the time this history was written, the project is a patient-facing SMART on FHIR R4 app with:

- Patient standalone SMART authorization using `launch.html` and `index.html`.
- Patient-specific reads of Patient, Observation, Condition, AllergyIntolerance, MedicationRequest, and Immunization.
- A patient dashboard, records sections, navigation, and expandable health timeline.
- Patient-friendly lab cards with results, units, dates, and plain-language test explanations; supported U.S. unit conversions. Reference ranges are not displayed.
- Dashboard overview counts for labs, medications, vaccinations, allergies, and health concerns; current-visit retrieval timestamp; quick links to records, timeline, and sharing.
- Separate handling for empty and unavailable data.
- Patient-controlled selection and preview of sections for sharing.
- Encrypted SMART Health Link and QR-code creation using a public demonstration hosting/viewer service.
- A README documenting the project and assignment requirements.

## Known limitations to keep visible

- The app requests up to 20 records per clinical resource type; complete pagination/history is not implemented.
- The app uses synthetic sandbox records and is not for real medical care.
- The sharing host is a public demonstration service. Anyone with a generated link/QR may be able to access the summary.
- The expiry selection is a reminder in the link payload; the demo host may not enforce expiry or revoke access.
- Do not claim browser testing for changes unless the user has tested them. Several changes were confirmed by the user, while other recent changes were only statically checked.


### 50. Replace the dashboard quick-actions box with full section navigation — 2026-12-16
- **Commit:** [58937d8](https://github.com/Trohrig4/Health-App/commit/58937d8321fd50c67f34f936e78cd0d8367ff6a7)
- Removed the “What would you like to do?” quick-actions panel from the home dashboard.
- Expanded the top navigation to include Home, Allergies, Health concerns, Medications, Vaccinations, Lab results, Search, Timeline, and Share.
- Added section targets so navigation jumps to each area; expandable health sections and the Share panel open when selected.
- Preserved the dashboard content, record retrieval, search behavior, timeline, and sharing workflow.
- **Testing:** All navigation links were checked against existing page IDs and the inline JavaScript parse check passed. Browser testing is pending user confirmation.


### 51. Remove search across patient health records — 2026-12-16
- **Commit:** [c2a8e04](https://github.com/Trohrig4/Health-App/commit/c2a8e04627243ac6c2318392aa0a11333524cdd9)
- Removed the patient-facing search panel, its search navigation link, styling, event listener, and search-results function.
- Kept the individual health record sections, dashboard overview, navigation to each section, timeline, and sharing workflow.
- **Testing:** Static source review completed; browser testing is pending user confirmation.


### 52. Add patient lab history trend charts — 2026-12-16
- **Commit:** [8cb1e55](https://github.com/Trohrig4/Health-App/commit/8cb1e553c0c3731f6ac30401556eb87d55d36467)
- Added an accessible trend-chart area inside Lab results & measurements.
- Groups repeated numeric Observation results by LOINC test (or test name when no LOINC code is available) and displayed unit; only groups with at least two dated values are charted.
- Plots measurements oldest to newest, uses the app's existing U.S. unit conversions and two-decimal display, and lists the plotted date/value pairs below the chart.
- Keeps individual lab cards unchanged and does not add reference ranges or additional FHIR requests. If data is unavailable or there are not enough repeated results, the chart area explains why.
- Chart points are positioned according to elapsed time between recorded dates, rather than assuming equal gaps between tests.
- **Follow-up refinement:** [e9ddcd3](https://github.com/Trohrig4/Health-App/commit/e9ddcd3c424a4933dc998c93e30242a3b5c30dcf) scales the horizontal axis to the actual dates.
- **Testing:** Inline JavaScript syntax and static markup/function checks passed; browser testing is pending user confirmation.


### 53. Add patient-friendly medication details — 2026-12-16
- **Commit:** [cd7e343](https://github.com/Trohrig4/Health-App/commit/cd7e343ef59e7abd5b539df549a0a6358a875add)
- Expanded medication cards to show the FHIR medication-request status, dosage instructions or structured dose, route, schedule, as-needed directions, prescriber, start/end dates, and allowed refills when those fields are present.
- Existing medication name, prescribed date, newest-first ordering, and empty/unavailable messaging are preserved. Missing details are omitted rather than guessed.
- No additional FHIR resource requests or medication changes were added; this remains read-only display of MedicationRequest data.
- **Testing:** Inline JavaScript syntax and static checks passed; browser testing is pending user confirmation.

### 54. Add patient-friendly medical glossary — 2026-12-16
- **Commit:** [8dc3177](https://github.com/Trohrig4/Health-App/commit/8dc3177ac8731a68add3e608eb5f71d679f235e2)
- Added a Medical glossary destination to the patient navigation.
- Added plain-language definitions grouped into lab results and measurements, medications, and health record terms.
- Definitions cover common terms such as Observation, LOINC, A1c, HDL, LDL, systolic/diastolic blood pressure, dosage, route, frequency, PRN, refills, allergy, immunization, and common record statuses.
- The glossary is informational only; it does not interpret an individual patient's results or provide diagnosis/treatment advice. It is separate from the removed record-search feature and adds no FHIR requests.
- **Testing:** Inline JavaScript syntax, glossary presence, and navigation target checks passed; browser testing is pending user confirmation.

### 55. Revert patient-friendly medical glossary — 2026-12-16
- **Reversal commit:** [0f08ab0](https://github.com/Trohrig4/Health-App/commit/0f08ab069a00822acb501e2d3bde2de18566b1f7)
- Removed the Medical glossary navigation link, glossary content, and glossary-only styling at the user's request.
- Restored the prior navigation and page layout. Existing lab explanations, medication details, lab history charts, FHIR requests, and sharing functionality were preserved.
- Removed the glossary requirement from project instructions. This entry preserves the history of the feature and its reversal.
- **Testing:** Inline JavaScript syntax passed; glossary markup/style absence checked. Browser testing is pending user confirmation.

### 56. Add current-session sharing history — 2026-12-16
- **Code commit:** [5c81d82](https://github.com/Trohrig4/Health-App/commit/5c81d82931d6cdf6d466b235eaf6d8647816dec7)
- Added a Sharing history area beneath the generated SMART Health Link and QR code.
- Records successful link creation time, selected health sections, and expiry reminder setting; newest first, capped at 20 entries.
- Stores only this metadata in sessionStorage. It does not store the actual sharing URL, encryption key, or health information. The history clears when the user signs out or the browser session ends.
- No new FHIR requests or changes to the existing encryption/hosting flow.
- **Testing:** Inline JavaScript syntax, unique HTML IDs, success-only history recording, and sign-out clearing checks passed. Browser testing is pending user confirmation.

### 57. Clarify sharing history entry limit — 2026-12-16
- **Code commit:** [0af1526](https://github.com/Trohrig4/Health-App/commit/0af15263fdf0300514cce5c336e433933d9c6c8c)
- Updated the Sharing history description to explicitly state that only the 20 most recent entries are kept.
- No behavior changes; the existing 20-entry cap remains unchanged.
- **Testing:** Inline JavaScript syntax check passed. Browser testing is pending user confirmation.


### 58. Refresh patient sign-in experience and unify app color palette — 2026-12-16
- **Code changes:** Updated `launch.html` with a welcoming patient-centered secure sign-in transition screen, clearer status messaging, responsive layout, and accessible reduced-motion handling. The existing SMART authorization settings, scopes, patient standalone launch, and redirect URI are unchanged.
- Updated the signed-out welcome panel in `index.html` and applied a consistent sage, teal, warm off-white, and white palette across the patient dashboard and record sections.
- No FHIR requests, resource handling, sharing behavior, or authentication logic were intentionally changed.
- **Testing:** Inline JavaScript syntax and static checks are being completed; browser testing is pending user confirmation.


### 59. Switch patient portal to a friendly blue color palette — 2026-12-16
- **Code changes:** Updated the sign-in screen and patient dashboard to use deep navy, medium blue, pale blue, warm white, and muted slate-blue tones. Updated navigation, buttons, cards, icons, and welcome backgrounds for a consistent patient-friendly appearance.
- Preserved the SMART authorization settings and all existing patient dashboard, FHIR, timeline, lab chart, medication, and sharing behavior.
- **Testing:** Inline JavaScript syntax and static checks passed; browser testing is pending user confirmation.


### 60. Require patient action before starting secure sign-in — 2026-12-16
- **Code commit:** [17b2440](https://github.com/Trohrig4/Health-App/commit/17b2440f6aabd2bb27ffcdffd59235c4e03e3e1a)
- Changed `launch.html` so the welcome screen remains visible until the patient selects **Continue to secure sign-in**.
- SMART authorization, patient standalone launch, existing scopes, sandbox issuer, and redirect URI are preserved; authorization now begins from the button click instead of automatically on page load.
- Added a connecting status, disabled button while redirecting, and a retry option if authorization fails.
- Updated project instructions to preserve this patient-controlled welcome-to-sign-in flow.
- **Testing:** Source-level checks completed; live browser testing is pending user confirmation.


### 61. Update README for the patient welcome and current portal experience — 2026-12-16
- **README commit:** [4c1e38e](https://github.com/Trohrig4/Health-App/commit/4c1e38e69c7f6333fd366b3253fe75e4873e40b2)
- Updated launch instructions to show the welcome screen first and explain that SMART authorization begins only after the patient clicks **Continue to secure sign-in**.
- Updated the SMART workflow explanation and `launch.html` file description to match the button-triggered authorization flow.
- Expanded the patient experience documentation to mention top navigation, the health timeline, medication details when supplied by FHIR, lab-history charts when enough dated results exist, and the session-only sharing history.
- Preserved the assignment requirement sections, FHIR resource descriptions, scope explanations, security notes, and sharing limitations.
- **Testing:** Documentation reviewed against the current `launch.html` and `index.html` source; browser testing of the deployed README instructions is pending user confirmation.


### 62. Update README app and sign-in links — 2026-12-16
- **README commit:** [ceae94a](https://github.com/Trohrig4/Health-App/commit/ceae94a10761578536158a6a4e88e8f6e65fd5fa)
- Changed the Live app link and the first launch/sign-in instruction to point to the GitHub Pages root URL: https://trohrig4.github.io/Health-App/.
- Kept the SMART redirect URI pointed at `index.html`, because that is the page that completes authorization after the sandbox sign-in.
- **Testing:** Checked that no old `launch.html` app links remain in the README and that the configured redirect URI is unchanged. Live browser testing is pending user confirmation.

### 63. Explain future sharing improvements in plain language — 2026-12-16
- **README commit:** [21f89ec](https://github.com/Trohrig4/Health-App/commit/21f89ecf2ba64e5a43cbf47f6db8d42692bcd3c8)
- Rewrote the Requirement 6 planned improvements as three plain-language goals: safer shared links with working expiration/revocation, easier opening by healthcare professionals, and stronger checks on the shared IPS summary.
- Clarified that these are future goals, not current features, and that the demonstration app should only be used with synthetic data.
- No application code or sharing behavior changed.
- **Testing:** Confirmed the updated wording is present in the README; no app behavior changed. Browser testing is not applicable to this documentation-only update.
