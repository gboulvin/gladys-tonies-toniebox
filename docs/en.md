# Tonies (Toniebox)

Reads your Toniebox and Creative-Tonie data from the Tonies cloud: battery level of each Toniebox, number of chapters and remaining recording time of each Creative-Tonie.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Tonies (Toniebox)** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in:

- **E-mail** and **Password** of your Tonies (mytonies) account;
- **Refresh interval**: how often the cloud is read (60 s minimum, 300 s by default);
- **Low battery threshold**: level under which the "Toniebox battery low" trigger fires.

Save, then use **Test the connection**: the integration says how many Tonieboxes and Creative-Tonies it found. The integration only talks to the Tonies cloud (no local connection). The password is stored as a secret and never logged.

## Usage

Each Toniebox becomes a device with a **Battery** feature. Each Creative-Tonie becomes a device with **Chapters** and **Remaining time** features. All of them are read-only. Add them to your dashboards from the Gladys devices screen.

Limits: playback state and volume are not exposed by the Tonies cloud API used here, so they are not available; the battery depends on what the cloud reports for your box.

## Scenes and dashboards

- **Triggers**: _Toniebox battery low_ (fires once when the battery crosses the threshold, with the `battery` variable) and _Creative-Tonie content changed_ (with `chapters` and `previous_chapters`).
- **Action**: _Refresh the Tonies_ reads the cloud immediately and returns the number of Tonieboxes and Creative-Tonies found.
- **Widget**: _Tonies_ shows the batteries (live), the chapters and time left of each Creative-Tonie, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-tonies-toniebox/issues). Remove your password from any log you share.
