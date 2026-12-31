# Patient Health Results & Sharing App

## What is this app?

This project is a patient-friendly way to view health information in one place. After signing in, a patient can review the information available in their electronic health record, including lab results, measurements, allergies, health concerns, medications, and immunizations.

Patients can also choose which information they want to share with a healthcare professional. The app creates a summary that can be opened using a link or QR code.

The goal is simple: make health information easier to find, understand, and share.

**Starting link for reviewers:** [Open the app welcome page](https://trohrig4.github.io/Health-App/launch.html)  
**[View the GitHub repository](https://github.com/Trohrig4/Health-App)**

> **Demo only:** This project uses fictional patient information from the SMART Health IT sandbox. It is for learning and demonstration, not for real medical care. The sharing feature uses a public demonstration service. Do not use it to share real patient information.

---

## Try the app

You do not need to install anything to try the online version.

1. Open the [app welcome page](https://trohrig4.github.io/Health-App/launch.html).
2. Select **Continue to secure sign-in**.
3. The SMART Health IT sandbox will open. Sign in and choose one of its sample patients.
4. After sign-in, you should return to the app and see the patient's dashboard.
5. Use the navigation at the top to explore the available sections: Home, Allergies, Health concerns, Medications, Vaccinations, Lab results, Timeline, and Share.
6. Open **Lab results** to review available results. If there are at least two dated numeric results for the same test, the app may also show a history chart.
7. To try the sharing feature, open **Share My Health Information**. Choose the sections you want to include, select an expiry reminder, and choose **Preview what I'll share**.
8. Review the preview. If it looks right, select **Create my health sharing link**. The app will display a link and QR code.
9. Open the link or scan the QR code to view the shared summary in the [SMART Health Link viewer](https://viewer.tcpdev.org/shlink.html).

### Reviewer test instructions

- **Starting URL:** `https://trohrig4.github.io/Health-App/launch.html`
- **Test environment:** SMART Health IT R4 sandbox (`https://launch.smarthealthit.org/`) using its built-in synthetic sample-patient sign-in. No separate app username or password is provided by this project; follow the sandbox's sign-in and sample-patient selection screens.
- **Launch configuration:** Patient standalone launch (launch type `3` in the sandbox launch options), with the app's `iss` pointing to the R4 sandbox FHIR endpoint. The app uses client ID `my_web_app` and returns to `https://trohrig4.github.io/Health-App/index.html`.
- **One way to verify it works:** After signing in and reaching the dashboard, open **Lab results**. Confirm that available Observation records appear with their dates, values, and units. If the selected sample patient has enough dated numeric results for a test, a history chart may also appear.

---

## 1. What can patients do?

The app is designed to make common health information easier to find without having to navigate a provider-focused electronic health record.

Patients can:
- Sign in through SMART on FHIR.
- View their available patient information and health records.
- Review lab results and measurements, including plain-language explanations for common tests.
- View allergies, health concerns, medications, and immunizations.
- See dates for records when the source provides them, with the newest records shown first.
- View a timeline that brings different types of health records together.
- Choose which sections to include in a health summary.
- Review the summary before sharing it.
- Create a shareable link and QR code.

The app can only show information that the connected health record makes available. It cannot guarantee that the record contains a patient's complete health history.

### How this builds on the starter app

This project develops the basic SMART on FHIR connection into a more complete patient-facing experience. In addition to signing in and retrieving FHIR data, it adds a patient-friendly dashboard, separate sections for clinical information, a health timeline, lab explanations using LOINC reference CSV files, lab-history charts when enough results are available, and a sharing workflow that lets patients select and preview information before creating an encrypted SMART Health Link and QR code. It also distinguishes sections that return no records from sections whose requests are unavailable.

---

## 2. Where does the health information come from?

The app connects to the **SMART Health IT FHIR R4 sandbox**, which provides fictional patient records for testing.

It reads these FHIR resource types:

| FHIR resource | What the app displays |
| --- | --- |
| `Patient` | The patient's name, birth date, and gender. |
| `Condition` | Health concerns or conditions. |
| `AllergyIntolerance` | Allergy information. |
| `MedicationRequest` | Prescribed medications and available prescription details. |
| `Immunization` | Immunizations and available dates. |
| `Observation` | Lab results and other measurements. |

### How does the app know which patient's records to request?

After the patient signs in, SMART provides the app with the ID of the patient who signed in. The app uses this ID when requesting that patient's records. This helps make sure the app requests records for the patient who started the session.

The app first reads the patient's basic information. It then requests the other resource types separately and places the results into the matching sections of the dashboard. In `js/patient-data.js`, `loadSummary()` starts these reads together with `Promise.all()`. The `search()` helper makes each patient-scoped search request and processes the returned FHIR Bundle. The app requests up to 20 records for each searched resource type.

### Example FHIR reads used by the app

| Resource | Request used by the app | How the response is used |
| --- | --- | --- |
| `Patient` | `client.patient.read()` | Retrieves the signed-in patient's basic demographic information for the dashboard. |
| `Condition` | `Condition?patient={id}&_count=20` | Supplies the patient's recorded health concerns or conditions. |
| `AllergyIntolerance` | `AllergyIntolerance?patient={id}&_count=20` | Supplies the recorded allergy and intolerance information. |
| `MedicationRequest` | `MedicationRequest?patient={id}&_count=20` | Supplies prescription-request records and the medication details available in those records. |
| `Immunization` | `Immunization?patient={id}&_count=20` | Supplies recorded immunizations and available dates. |
| `Observation` | `Observation?patient={id}&_count=20` | Supplies laboratory results and other measurements shown in the Lab Results and related views. |

For the five search requests, `{id}` is the patient ID returned by the authorized SMART client. In the code, the request is made with `client.request()` and the patient ID is URL-encoded before it is added to the query string. The response is expected to be a FHIR `Bundle`; the app extracts the resources from its entries and passes them to the dashboard display logic.

When a patient chooses to share information, the app gathers the selected records into a FHIR document Bundle. A Bundle is a group of related FHIR resources. The Composition resource at the beginning describes the summary.

The sandbox does not provide the complete patient summary through one request, so the app gathers the different types of records separately and builds the selected summary in the browser.

---

## 3. How does SMART on FHIR sign-in work?

SMART on FHIR provides the sign-in and permission process that allows the app to connect to a patient's information. The project uses two main files:

- **`launch.html`:** Shows the welcome page and starts the sign-in process when the patient selects **Continue to secure sign-in**.
- **`index.html`:** Receives the patient after sign-in and coordinates the page. It loads the JavaScript files, starts patient-data initialization, connects the data-loading process to the display functions, and wires up page interactions.

The work is separated across JavaScript files in the `js/` folder. In particular, `patient-data.js` completes the authorized FHIR connection and retrieves the patient's records; `health-display.js` displays the retrieved information.

### The sign-in process, step by step

1. The patient opens the app and selects **Continue to secure sign-in**.
2. The app runs `FHIR.oauth2.authorize()`. This begins the SMART authorization process and sends the patient to the sandbox.
3. The patient signs in and chooses a sample patient.
4. The sandbox sends the browser back to the app's return page, `index.html`.
5. The sandbox redirects the browser to `index.html` with the authorization response, including an authorization code.
6. The inline script in `index.html` calls `initializePatientData()` in `js/patient-data.js`. That function calls `FHIR.oauth2.ready()` once. The `fhirclient` 3.0.1 library processes the authorization response and handles the library-managed authorization-code token exchange with the sandbox. PKCE protects the exchange by binding the code redemption to the browser authorization flow that started sign-in. The library provides the app with an authorized FHIR client.
7. After the client is ready, `initializePatientData()` loads the two LOINC CSV reference files and then calls `loadSummary()`. The authorized client uses its access token to make the permitted FHIR requests. When the records have been retrieved, the callback supplied by `index.html` runs `showSummary()` in `js/health-display.js` to display the dashboard.

### What do the SMART settings mean?

These settings tell the sandbox which app is connecting, where to send the patient after sign-in, and what information the app is asking to read.

| Setting | In everyday language |
| --- | --- |
| Launch type: Patient standalone | The patient opens the app themselves. They are not opening it from inside a healthcare provider's EHR. |
| FHIR server URL (`iss`) | The R4 sandbox FHIR endpoint. `launch.html` builds the `iss` value from `https://launch.smarthealthit.org/v/r4/sim/` plus the encoded patient-standalone launch options and the `/fhir` endpoint. |
| Client ID: `my_web_app` | The public identifier the sandbox uses to recognize this app. It is not a password or secret. |
| Requested scopes | The exact scope string is `launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read`. |
| Redirect URI | `index.html`, which resolves to `https://trohrig4.github.io/Health-App/index.html`. This is where the sandbox returns the browser after authorization. |
| FHIR version: R4 | The version of the FHIR standard used to describe and exchange the health information. |
| Client type: Public | The app runs in the browser, so it cannot safely keep a private client secret. No client secret is used. |

### What the requested scopes mean

- `launch/patient` requests a patient standalone launch context so the sandbox can identify the patient selected during sign-in.
- `openid` requests OpenID Connect identity information as part of sign-in.
- `fhirUser` requests the FHIR user identity associated with the authenticated session.
- Each `patient/[Resource].read` scope requests read access to that specific resource type for the patient in the launch context. The app asks for Patient, AllergyIntolerance, Condition, MedicationRequest, Immunization, and Observation read scopes; it does not request write scopes.

The sandbox's authorization server may grant the requested permissions according to its configuration. The app can only make requests allowed by the resulting authorized session.

### How the authorization code becomes an access token

Because this is a browser-based public client, the app does not use a client secret. The SMART client library handles the browser-side OAuth 2.0 authorization-code flow and PKCE. PKCE uses a per-authorization code verifier and its corresponding challenge so that the authorization code can be redeemed by the same client flow that initiated sign-in. After the sandbox redirects back to the registered redirect URI, `FHIR.oauth2.ready()` lets `fhirclient` process the response and complete the token exchange. The resulting access token is then used by the authorized client when it makes FHIR requests. The app does not manually construct or send the token exchange request.

### What can the app do with the information?

The app requests read-only access to the listed records. It can display the information, but it does not have permission to create, change, or delete records in the patient's health record.

The project is a static website hosted on GitHub Pages. It does not have its own backend server or database for storing patient records.

---

## 4. Making health information easier to understand

Health information can be difficult to interpret when it is spread across different parts of a medical record. This app brings available information into clearly named sections and uses plain-language descriptions where possible.

Some features include:
- A timeline that organizes available records by date.
- Newest-first ordering for dated records.
- Medication details such as status, dose, route, schedule, prescriber, dates, and refills when those details are included in the source record.
- Lab-history charts when there are at least two dated numeric results for the same test.
- Short, plain-language explanations for common lab tests.
- Conversion of certain recognized measurements into familiar U.S. units. If the app cannot confidently identify a supported conversion, it keeps the original value and unit.

### How are lab tests explained?

The app uses LOINC (Logical Observation Identifiers Names and Codes) to help identify laboratory tests consistently. Different healthcare systems may use different wording for the same test, so the LOINC code provides a standardized way to recognize what is being measured.

Instead of writing every LOINC code and its details directly into the JavaScript, the app uses two separate CSV files: `loinc-reference.csv` for LOINC reference details and `loinc-patient-explanations.csv` for curated, patient-friendly explanations. This keeps the application code shorter and makes the reference information easier to maintain.

The process works like this:

1. The shared helper functions in `js/helpers.js` load `loinc-reference.csv` and `loinc-patient-explanations.csv` before the patient summary is processed.
2. When the app processes a patient's Observation, it looks for the LOINC code in that FHIR resource.
3. The app first checks the curated explanation CSV for a patient-friendly explanation for that code. These explanations take priority because they can describe common tests in clearer everyday language.
4. If there is no curated explanation, the app uses the LOINC reference information, such as the component and sample-system details, to create a basic description of what the test measures.
5. If the app cannot find enough reference information to create an explanation, it leaves the explanation blank. The original lab result can still be displayed.

The reference file is loaded before the patient summary is processed so that the lookup information is available when lab results are displayed.

These descriptions explain what a test measures; they do not interpret an individual result, diagnose a condition, or replace medical advice. The automatic descriptions may also contain technical terms because the reference information is not a complete patient-friendly definition for every LOINC code.

### What if a section is empty or does not load?

An empty section does not always mean the patient has no information about that topic. The connected sandbox may not have any records for that section, or the information may not have been included in the response.

The app also distinguishes between a successful request that returned no records and a request that failed. If it cannot load a section, it tells the patient rather than suggesting that no records exist. The sharing preview identifies sections that could not be loaded, and the app will not create a link that says it includes information it could not retrieve.

For example, a `MedicationRequest` is a prescription-request record. Its presence does not prove that the patient filled the prescription or is currently taking the medication. The app displays the information available in the record rather than treating it as confirmation of current use.

A missing value is shown as unavailable/not recorded where the relevant display supports that fallback. A successful search that returns no entries is treated as an empty section; a request error is treated as unavailable rather than being presented as proof that the patient has no records. For example, an empty allergy response means that the server returned no allergy records in that response, not that the patient definitely has no allergies.

The app cannot confirm that a patient's record is complete and does not provide medical advice.

---

## 5. Privacy, security, and current limitations

This project is a learning demonstration, not a production healthcare application.

- **Fictional records:** The app uses sample patients from the SMART Health IT R4 sandbox. It is not intended for real patient information.
- **No client secret:** The app is a public website. Its Client ID identifies the app, but it is not a password. A private secret cannot be protected in browser code, so no client secret is included in the repository or client-side application.
- **Read-only access:** The app requests permission to read the listed FHIR resources. It does not create, edit, or delete health records.
- **Browser session and tokens:** The SMART `fhirclient` library handles the authorization response, PKCE flow, token exchange, and authorized client session in the browser. Access tokens are not hard-coded into the source files, committed to GitHub, or included in the app's health-summary export. The project has no backend database for patient records. During a recording, token values and other session credentials should remain off-screen.
- **Limited record requests:** The app requests up to 20 records per clinical resource type. It does not yet provide a complete record-history or pagination workflow.
- **Limited unit conversions:** Only recognized tests and supported source units are converted. Other results remain in their original units.
- **Sharing link access:** The sharing feature uses a public demonstration hosting service. Anyone who obtains a generated link or QR code may be able to access the shared summary.
- **Expiry is not guaranteed:** The selected expiry is included as an expiry reminder in the SMART Health Link. The demo hosting service may not automatically block access or remove the hosted file when that time passes.
- **No confirmed link revocation:** The app does not currently have a verified server-side process for turning off previously created links.

**Please do not use this demonstration to access or share real patient information.**

---

## 6. “Kill the Clipboard” patient sharing

The sharing feature is intended to help patients bring relevant health information to a healthcare professional without having to rewrite everything by hand.

### How sharing works

1. The patient chooses which sections to share: Problems, Allergies, Medications, Immunizations, and Labs & Observations. Basic Patient information is included automatically.
2. The patient reviews a preview of the selected information.
3. The app gathers the selected records into a FHIR document Bundle. A Composition describes the contents of the summary.
4. The app encrypts the summary in the browser using AES-256-GCM (`A256GCM`). Encryption protects the contents so that someone needs the appropriate information in the SMART Health Link to read them.
5. The encrypted file is sent to the public demonstration hosting service.
6. The app creates a SMART Health Link and displays it as a link and QR code.
7. A recipient can open the link or scan the QR code using the [SMART Health Link viewer](https://viewer.tcpdev.org/shlink.html).

This could help reduce repeated intake questions and manual typing by giving patients a way to share selected information that is already in their electronic record.

### What works now?

The current app supports section selection, previewing, encrypted upload, SMART Health Link creation, QR code display, and opening the link in the demonstration viewer.

The Share section also keeps a short history of successful link creations during the current browser session (up to 20 entries). It records when a link was created and which sections were selected. It does not save the link itself or the health information. This history clears when the patient signs out or ends the browser session.

### What could be improved next?

- **Safer sharing links:** Use a hosting service designed for sensitive health information that can reliably expire links and let patients revoke them.
- **Easier access for healthcare professionals:** Test the links and QR codes with more compatible apps and viewers.
- **More IPS checks:** Add further checks to make sure the shared summary follows the International Patient Summary (IPS) format.

These are future improvements, not features that are currently complete. Until the app has been properly secured and tested for real-world use, it should only be used with fictional demonstration data.

---

## Project files

| File | What it does |
| --- | --- |
| `launch.html` | Displays the welcome page and starts SMART sign-in. |
| `index.html` | Main page after SMART sign-in. Loads the app's scripts, starts patient-data initialization, and connects page interactions to the appropriate functions. |
| `js/helpers.js` | Shared helper functions, formatting, LOINC lookups, and loading/parsing the CSV reference files. |
| `js/patient-data.js` | Completes the authorized FHIR session and retrieves the patient's FHIR resources. |
| `js/health-display.js` | Builds and displays the patient dashboard and health timeline. |
| `js/lab-results.js` | Builds lab result displays and lab-history charts. |
| `js/sharing.js` | Handles share selection, preview, FHIR summary creation, encryption, sharing links, and QR codes. |
| `loinc-reference.csv` | LOINC reference data used to identify tests and support basic test descriptions. |
| `loinc-patient-explanations.csv` | Curated patient-friendly explanations for selected LOINC codes. |
| `health.html` | A simple page used to check that static hosting is working. |
| `.nojekyll` | Helps GitHub Pages serve the repository files as they are. |
| `README.md` | This guide to the project, how to try it, and how it works. |

## Technology and helpful references

- [FHIR R4](https://hl7.org/fhir/R4/) — the standard used to represent and exchange health information.
- [SMART App Launch](https://hl7.org/fhir/smart-app-launch/) — the framework used for app authorization and connection to the health record.
- [SMART Health IT Sandbox](https://launch.smarthealthit.org/) — the test environment with fictional patient records.
- [FHIR International Patient Summary](https://hl7.org/fhir/uv/ips/) — a standard for sharing a concise patient summary.
- [SMART Health Links specification](https://hl7.org/fhir/uv/smart-health-cards-and-links/links-specification.html) — the specification behind the health-sharing links.
- [fhirclient JavaScript library](https://github.com/smart-on-fhir/client-js) — the library used by the app to connect to the FHIR server.
- [GitHub Pages](https://docs.github.com/en/pages) — the service hosting the app.
