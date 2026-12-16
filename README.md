# Patient Health Results & Sharing App

A patient-facing app designed to make it easy for people to retrieve and access their health results. After signing in, patients can review available lab results, measurements, and other health information from their electronic health record in one easy-to-use place. They can also choose what information to include in a summary and share it with a healthcare professional through a link or QR code.

The app connects to the SMART Health IT **FHIR R4 sandbox** and is hosted as a static website with GitHub Pages. It displays the information returned for the signed-in patient; it does not guarantee that the connected record contains every result or health record.

**Live app:** https://trohrig4.github.io/Health-App/launch.html  
**GitHub repository:** https://github.com/Trohrig4/Health-App

> **Demo notice:** This project uses synthetic sandbox patient data. It is for learning and demonstration, not for real medical care. The sharing feature uses a public demonstration service; only share generated links with people you trust.

---

## Launch the app

You do not need to install software or enter a client secret to try the deployed app.

1. Open the [SMART Patient App sign-in page](https://trohrig4.github.io/Health-App/launch.html).
2. The app starts a **patient standalone launch** against the [SMART Health IT R4 sandbox](https://launch.smarthealthit.org/).
3. When the sandbox opens, sign in/select a synthetic patient using the sandbox's patient sign-in screen.
4. The sandbox sends you back to the app at `index.html`.
5. After sign-in, the app should show the patient's name and basic information, followed by Allergies and the Clinical Records sections.
6. Open Problems, Medications, Immunizations, and Labs & Observations to view the returned records.
7. To try sharing, open **Share My Health Information**, choose the sections to include, select an expiry reminder, and choose **Preview what I'll share**. Then select **Create my health sharing link**. The app should display a link and QR code.
8. Open the generated link or scan the QR code to see the summary in the [SMART Health Link viewer](https://viewer.tcpdev.org/shlink.html).

**Launch settings used by the app**

| Setting | Value |
| --- | --- |
| Launch type | Patient standalone |
| FHIR version | R4 |
| Sandbox | SMART Health IT |
| Client ID | `my_web_app` |
| Redirect URI | `https://trohrig4.github.io/Health-App/index.html` |
| Client secret | None; this is a public browser-based client |
| FHIR server URL (`iss`) | Built in `launch.html` using the SMART Health IT R4 simulator URL |

The sandbox simulator URL includes an encoded launch configuration. The app passes that URL as the `iss` value when it starts authorization. No additional public configuration values need to be typed into the sandbox for the deployed app.

If the sign-in page does not return to the app, check that GitHub Pages is enabled for the repository and that the redirect URL above matches the deployed app location.

---

## Requirement 1: Working app and clear purpose

**Who is it for?** Patients who want convenient access to their available health results and other health information, without having to navigate a provider-facing electronic health record.

**What problem does it address?** Health results can be difficult for patients to find and bring to appointments. Patients may also be asked to remember or manually rewrite information that already exists in an electronic health record. This app provides a straightforward patient-facing place to retrieve and review the information returned by the connected record, then prepare selected information to share with a healthcare professional.

**What can a patient do?**
- Sign in through SMART on FHIR.
- Easily access patient information and available lab results, measurements, allergies, problems, medications, and immunizations.
- Review record dates and see common measurements in U.S. units when the test and source unit are recognized.
- Choose which clinical sections to include in a summary.
- Preview the selected information before sharing.
- Create a SMART Health Link and QR code.

Compared with a basic SMART launch example, this project adds an easy-to-use patient results and records view, plain-language explanations for common lab tests, clinical sections, missing-data messaging, U.S. unit display conversions, a share-selection and preview workflow, and encrypted SMART Health Link/QR sharing.

---

## Requirement 2: FHIR data retrieval and use

**Sandbox:** The app connects to the SMART Health IT FHIR R4 simulator.

**FHIR resources requested**

| FHIR resource | How the app uses it |
| --- | --- |
| `Patient` | Displays the signed-in patient's name, birth date, and gender. |
| `Condition` | Displays problems/conditions. |
| `AllergyIntolerance` | Displays allergy information. |
| `MedicationRequest` | Displays prescribed medication information and available prescription dates. |
| `Immunization` | Displays immunizations and administration dates. |
| `Observation` | Displays laboratory results and other measurements. |

After authorization, the app gets the patient context from `client.patient.id`. It reads the Patient resource with `client.patient.read()` and searches each clinical resource using a patient-specific request in this format:

```javascript
client.request("ResourceType?patient=" + encodeURIComponent(patientId) + "&_count=20")
```

The patient ID in each search keeps the results tied to the patient who signed in. The app uses the returned FHIR resources to populate the matching sections and assembles selected resources into a FHIR document Bundle with a Composition for sharing.

The SMART Health IT sandbox used here does not provide the `Patient/$summary` operation, so the app retrieves the individual resource types and assembles the summary in the browser.

---

## Requirement 3: SMART workflow and settings

The app uses the `fhirclient` JavaScript library (version 3.0.1) from a CDN. The library handles the SMART authorization steps so the app does not need to implement the OAuth protocol manually.

### Launch type and FHIR server (`iss`)

This is a **patient standalone launch**. The patient starts at `launch.html`. That page builds the SMART Health IT R4 simulator URL and supplies it as the `iss` value. The SMART authorization server uses its discovery information to provide the authorization endpoint and token endpoint.

### Client ID

The client ID is `my_web_app`. It identifies this browser application to the sandbox. It is not a password, client secret, or access token. Because this is a public static web app, no client secret is embedded in the repository.

### Scopes

The app requests these scopes in `launch.html`:

| Scope | Why it is requested |
| --- | --- |
| `launch/patient` | Starts a patient standalone launch and asks the sandbox to establish patient context. |
| `openid` | Requests OpenID Connect identity information as part of sign-in. |
| `fhirUser` | Requests the identity of the user represented by the SMART launch. |
| `patient/Patient.read` | Allows the app to read the patient's Patient resource. |
| `patient/Condition.read` | Allows the app to read the patient's conditions. |
| `patient/AllergyIntolerance.read` | Allows the app to read the patient's allergy information. |
| `patient/MedicationRequest.read` | Allows the app to read the patient's medication requests. |
| `patient/Immunization.read` | Allows the app to read the patient's immunizations. |
| `patient/Observation.read` | Allows the app to read the patient's observations, including lab results. |

These are read scopes. The app does not request permission to create, update, or delete FHIR records. The authorization server determines which scopes are granted.

### Redirect URI

The redirect URI is `index.html` (the full deployed URL is shown in the launch settings table). After the patient authorizes the app, the browser returns to this page. The redirect URI must match the app's configured location.

### Starting and completing authorization

In `launch.html`, the app calls:

```javascript
FHIR.oauth2.authorize({
  clientId: "my_web_app",
  scope: "launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read",
  redirectUri: "index.html",
  iss: sandboxIss
});
```

This starts the SMART authorization process and redirects the browser to the sandbox. The patient signs in and approves the requested access. The sandbox returns the browser to `index.html` with the authorization response.

In `index.html`, the app calls:

```javascript
FHIR.oauth2.ready()
  .then(loadSummary)
  .then(showSummary);
```

The `fhirclient` library completes the authorization-code and access-token exchange and prepares an authorized client. The app then uses that client to read the patient and make the FHIR requests described in Requirement 2. The patient context supplied by the SMART launch determines which patient's records are requested.

---

## Requirement 4: Accurate and understandable information

The app is designed to make the returned information readable to a patient:
- Health information is grouped into named sections.
- Record dates are shown alongside the information where available.
- Records with dates are sorted from most recent to oldest.
- Common lab and measurement values are converted to U.S. units only when both the test code and source unit are recognized. Values that cannot be confidently converted are left in their original units.
- The interface explains that an empty result does not prove that no health information exists.

The app distinguishes between a successful search that returned no records and a search that could not be completed. If a request is unavailable, the section says the information could not be loaded instead of claiming that no records exist. The share preview identifies unavailable sections, and the app prevents a selected unavailable section from being included in a new share link.

**Limitations:** The app can only display information returned by the connected sandbox. A missing record may not exist in that data source, may not have been shared with the app, or may not have been returned by the request. The app does not independently verify that a patient's record is complete or provide medical advice.

---

## Requirement 5: Responsible development

**Synthetic data:** The app uses synthetic patients from the SMART Health IT R4 simulator. It is not intended to access real patient records for this demonstration.

**Secret protection:** The app is a public browser-based client. It does not contain a client secret. The client ID is a public identifier, not a credential. The SMART client library manages the authorization response and access token for the browser session. Do not put passwords, access tokens, private keys, or other secrets in this public repository, README, screenshots, or recording.

**Read-only access:** The app requests read scopes for the listed FHIR resources. It does not create, edit, or delete patient records.

**Known limitations:**
- This is a demonstration app, not a production clinical system.
- The sandbox may have incomplete or changing synthetic records.
- The app requests up to 20 records per clinical resource type and does not currently provide a complete record-history or pagination workflow.
- U.S. unit conversion is limited to recognized LOINC tests and supported source units; other values remain in their supplied units.
- The sharing feature uses a public demonstration hosting service. Anyone who obtains a generated link or QR code may be able to access the shared summary.
- The selected expiry is an expiry reminder in the SMART Health Link payload. The demo hosting service may not automatically block access or revoke the hosted file when that time passes.
- The app has no verified server-side revocation workflow for previously created links.

Do not use this demonstration to share real patient information.

---

## Requirement 6: “Kill the Clipboard” patient sharing feature

**This requirement applies to this project.** The app is patient-facing and includes an IPS-style summary, SMART Health Link, and QR code sharing.

The patient can choose which clinical sections to share: Problems, Allergies, Medications, Immunizations, and Labs & Observations. Patient information is always included. Before creating a link, the patient can preview the selected sections and the records they contain.

When the patient creates a link, the app:
1. Builds a FHIR document Bundle containing a Composition, the Patient resource, and the selected clinical resources.
2. Encrypts the Bundle in the browser using the JOSE library with direct encryption and AES-256-GCM (`A256GCM`).
3. Uploads the encrypted content to the public demonstration sharing API.
4. Creates a SMART Health Link containing the information needed by a compatible viewer to retrieve and decrypt the summary.
5. Displays the link and a QR code that opens the summary in the SMART Health Link viewer.

A healthcare professional who receives the link or scans the QR code can open the shared summary in the [SMART Health Link viewer](https://viewer.tcpdev.org/shlink.html). This can reduce repeated intake questions and manual re-entry by making selected information from the patient's electronic record available for review.

**What works now:** Section selection, preview, encrypted upload, SMART Health Link creation, QR display, and opening the link in the demonstration viewer.

**Planned improvements:** Use a production-grade hosting service with verified expiration enforcement and revocation, improve recipient-side compatibility and testing, and expand validation of the generated IPS document. The current public demo service should not be treated as a production secure exchange.

---

## Project files

| File | Purpose |
| --- | --- |
| `launch.html` | Starts patient standalone SMART authorization. |
| `index.html` | Receives the authorization response, retrieves FHIR data, displays the patient summary, and creates share links/QR codes. |
| `health.html` | Simple static hosting check. |
| `.nojekyll` | Helps GitHub Pages serve the repository files as-is. |
| `README.md` | Project overview, launch instructions, and credential requirement explanations. |

## Technology and references

- [FHIR R4](https://hl7.org/fhir/R4/)
- [SMART App Launch](https://hl7.org/fhir/smart-app-launch/)
- [SMART Health IT Sandbox](https://launch.smarthealthit.org/)
- [FHIR International Patient Summary](https://hl7.org/fhir/uv/ips/)
- [SMART Health Links specification](https://hl7.org/fhir/uv/smart-health-cards-and-links/links-specification.html)
- [fhirclient JavaScript library](https://github.com/smart-on-fhir/client-js)
- [GitHub Pages](https://docs.github.com/en/pages)

## Before submitting

- [ ] Confirm the deployed app link opens and completes sign-in.
- [ ] Confirm the repository contains the same version of the app shown in the recording.
- [ ] Test the README launch steps from the beginning.
- [ ] Record a 6–8 minute screen-and-microphone demonstration (maximum 10 minutes).
- [ ] Show and explain Requirements 1–5 in the recording, including the actual SMART settings and code for Requirement 3.
- [ ] Demonstrate Requirement 6 in the same recording, including what the recipient opens with the link or QR code.
- [ ] Upload the recording to YouTube and verify reviewers can watch it without requesting access.
- [ ] Check that the recording and repository do not expose passwords, access tokens, or secrets.
