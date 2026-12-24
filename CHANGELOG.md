# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-02

### Added

- First version of the Tonies (Toniebox) integration, created from the Gladys JavaScript template.
- Tonies cloud client (account e-mail and password): one device per Toniebox (battery) and per Creative-Tonie (chapters, remaining time).
- Scene triggers `battery_low` and `content_changed`, scene action `refresh_tonies`, dashboard widget `tonies_status`, and a "Test the connection" button.
- English, French, German and Spanish manifest texts, messages and documentation; a cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1), no bump needed.

### Removed

- The template's demonstration devices, Open-Meteo weather example, and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-tonies-toniebox/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-tonies-toniebox/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-tonies-toniebox/releases/tag/v1.1.0
