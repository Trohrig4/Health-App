# Patient Health Results & Sharing App

A patient-facing app designed to make it easy for people to retrieve and access their health results. After signing in, patients can review available lab results, measurements, and other health information from their electronic health record in one easy-to-use place. They can also choose what information to include in a summary and share it with a healthcare professional through a link or QR code.

The app connects to the SMART Health IT **FHIR R4 sandbox** and is hosted as a static website with GitHub Pages. It displays the information returned for the signed-in patient; it does not guarantee that the connected record contains every result or health record.

**Live app:** https://trohrig4.github.io/Health-App/launch.html  
**GitHub repository:** https://github.com/Trohrig4/Health-App

> **Demo notice:** This project uses synthetic sandbox patient data. It is for learning and demonstration, not for real medical care. The sharing feature uses a public demonstration service; only share generated links with people you trust.

---

## Launch the app

You do not need to install software or enter a client secret to try the deployed app.

1. Open the [SMART Patient App welcome page](https://trohrig4.github.io/Health-App/launch.html).
2. Read the welcome message, then select **Continue to secure sign-in**. The app does not start authorization until you click this button.
3. The app starts a **patient standalone launch** against the [SMART Health IT R4 sandbox](https://launch.smarthealthit.org/).
4. When the sandbox opens, sign in/select a synthetic patient using the sandbox's patient sign-in screen.
5. The sandbox sends you back to the app at `index.html`.
6. After sign-in, the app should show the patient's name and health dashboard.
7. Use the top navigation to open Home, Allergies, Health concerns, Medications, Vaccinations, Lab results, Timeline, and Share.
8. In Lab results, review individual results and any available lab-history charts. A chart needs at least two dated numeric results for the same test.
9. To try sharing, open **Share My Health Information**, choose the sections to include, select an expiry reminder, and choose **Preview what I'll share**. Then select **Create my health sharing link**. The app should display a link and QR code.
10. Open the generated link or scan the QR code to see the summary in the [SMART Health Link viewer](https://viewer.tcpdev.org/shlink.html).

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

Once the patient signs in, SMART provides the app with the ID of the patient who launched it. The app gets that ID from `client.patient.id`, then uses it to request records for that patient only. It reads the patient's basic details with `client.patient.read()` and searches for the other record types using a request like this:

```javascript
client.request("ResourceType?patient=" + encodeURIComponent(patientId) + "&_count=20")
```

The `patient=` part of the request tells the FHIR server which patient's records to return. The app takes the results and displays them in the matching sections, such as Lab Results or Medications. When the patient chooses to share information, the app puts the selected records into a FHIR document Bundle. A Bundle is a group of related FHIR resources; its Composition explains what the document contains.

The sandbox does not support a single request for a complete patient summary (`Patient/$summary`). Instead, the app requests each type of record separately and builds the selected summary in the browser.

---

## Requirement 3: SMART workflow and settings

The app uses the `fhirclient` JavaScript library (version 3.0.1), loaded from a CDN. This library manages the technical sign-in process. In simple terms, it sends the patient to the sandbox to approve access, handles the return to the app, and prepares the app to make approved requests for health information.

### Launch type and FHIR server (`iss`)

This app uses a **patient standalone launch**. The patient begins at `launch.html`, outside a provider's electronic health record. That page builds the SMART Health IT R4 simulator address and passes it as `iss` (the FHIR server address). The SMART server provides the sign-in and token-service addresses through its discovery information. A token is what the app uses to prove that the patient approved access.

### Client ID

The client ID is `my_web_app`. It is the public name the sandbox uses to identify this app. It is not a password and is not the access token. Because this is a public website that runs in the patient's browser, it does not use or store a client secret in the repository.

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

These permissions are read-only: they allow the app to view the listed information, not create, change, or delete health records. The sandbox decides which requested permissions it grants. The permissions granted may be different from the permissions the app requested.

### Redirect URI

The redirect URI is `index.html` (the full website address appears in the launch settings table). After the patient approves access, the sandbox sends the browser back to this page. The address must match the app's configured redirect address so the sign-in process can finish.

### Starting and completing authorization

In `launch.html`, the welcome page displays a **Continue to secure sign-in** button. The app attaches the authorization call to that button's click event:

```javascript
continueButton.addEventListener("click", function () {
  FHIR.oauth2.authorize({
    clientId: "my_web_app",
    scope: "launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read",
    redirectUri: "index.html",
    iss: sandboxIss
  });
});
```

This means opening the welcome page alone does not redirect the patient. The SMART authorization process starts only after the patient chooses to continue. The page then shows a connecting status while the browser is sent to the sandbox. The patient signs in and approves the requested permissions. The sandbox then sends the browser back to `index.html` with a temporary authorization code. The code is part of the sign-in process; it is not the same as the access token used for FHIR requests.

In `index.html`, the app calls:

```javascript
FHIR.oauth2.ready()
  .then(loadSummary)
  .then(showSummary);
```

When `FHIR.oauth2.ready()` runs, the `fhirclient` library finishes the authorization-code exchange: it securely sends the temporary code to the token service and obtains an access token when the exchange succeeds. The library prepares an authorized client for the app. The app then uses that client to request the patient's records. The patient context from the SMART launch helps ensure the requests are for the patient who signed in.

---

## Requirement 4: Accurate and understandable information

The app aims to make health information easier for patients to find and understand:
- Results and other records are organized into clearly named sections and can be opened from the top navigation.
- The health timeline brings available record types together in date order.
- Medication details such as status, dose, route, schedule, prescriber, dates, and refills are shown when the FHIR record supplies them.
- Lab-history charts show repeated numeric results over time when at least two dated results are available for the same test.
- Dates appear beside records when the source includes a date.
- Dated records are shown from newest to oldest.
- Some familiar measurements are converted to U.S. units when the test and original unit are recognized. If the app cannot safely identify a conversion, it leaves the original unit unchanged.
- Common lab tests have short, plain-language explanations.
- The app explains that seeing no results in a section does not necessarily mean the patient has no health information.

The app treats two situations differently: a request that worked but found no records, and a request that failed or could not be reached. In the second situation, the app tells the patient that the information could not be loaded. It does not incorrectly say that no records exist. The share preview also points out unavailable sections, and the app will not create a link that claims to include a section it could not retrieve.

**What to keep in mind:** The app can only show information the connected sandbox sends back. A result that is not shown might not be in the sandbox, might not have been shared with the app, or might fall outside the records requested. The app cannot confirm that a patient's record is complete and it does not provide medical advice.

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

The patient chooses which sections to include: Problems, Allergies, Medications, Immunizations, and Labs & Observations. Basic Patient information is included automatically. Before sharing, the patient can review a preview showing the selected sections and records.

When the patient creates a link, the app:
1. Collects the Patient information and the selected records into a FHIR document Bundle. A Composition at the start of the Bundle describes the summary.
2. Encrypts the summary in the browser using the JOSE library and AES-256-GCM (`A256GCM`). Encryption scrambles the contents so they can only be read by someone with the information needed to decrypt them.
3. Sends the encrypted file to the public demonstration sharing service.
4. Creates a SMART Health Link with the information a compatible viewer needs to find and decrypt the summary.
5. Shows the patient a link and a QR code. The recipient can open the link or scan the code in the SMART Health Link viewer.

A healthcare professional who receives the link or scans the QR code can open the summary in the [SMART Health Link viewer](https://viewer.tcpdev.org/shlink.html). This may reduce repeated intake questions and manual typing because the patient can share selected information that is already in the electronic record, rather than having to remember or write it all down again.

**What works now:** Section selection, preview, encrypted upload, SMART Health Link creation, QR display, and opening the link in the demonstration viewer. The Share section also shows a session-only history of successful link creations (up to 20 entries). It records the creation time and selected sections, not the actual link or health information, and clears when the patient signs out or ends the browser session.

**Ideas for future improvements:**

- **Make shared links safer:** Move from the public demo hosting service to a more reliable service designed for sharing health information. The new service should be able to make links stop working when they expire and let the patient turn off a link when it is no longer needed.
- **Make sharing easier for healthcare professionals:** Test the link and QR code with more compatible apps and viewers so recipients have a better chance of opening the summary without extra steps.
- **Check the summary more thoroughly:** Add more checks to make sure the health information is organized correctly and follows the International Patient Summary (IPS) format before it is shared.

These are future goals, not features that are currently available. Until they are completed and tested, this project should only be used with synthetic demonstration data—not real patient information.

---

## Project files

| File | Purpose |
| --- | --- |
| `launch.html` | Displays the welcome screen and starts patient standalone SMART authorization after the patient selects **Continue to secure sign-in**. |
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
