#!/usr/bin/env bash
# CI only: archives the Safari app and uploads it to App Store Connect.
# Expects dist/safari to be built and scripts/safari/setup-signing.sh to have run.
set -euo pipefail

: "${VERSION:?}" "${TEAM_ID:?APPLE_TEAM_ID secret is not set}"
: "${GITHUB_RUN_NUMBER:?}" "${GITHUB_RUN_ATTEMPT:?}"

# e.g. 142.1 for run 42, first attempt. Grows with every run and retry.
BUILD_NUMBER="$(( ${BUILD_NUMBER_OFFSET:-100} + GITHUB_RUN_NUMBER )).${GITHUB_RUN_ATTEMPT}"
: "${ASC_KEY_ID:?}" "${ASC_ISSUER_ID:?ASC_ISSUER_ID secret is not set}"

cd "$(dirname "$0")/../.."

project="Octarine Web Clipper/Octarine Web Clipper.xcodeproj"
archive="$RUNNER_TEMP/OctarineWebClipper.xcarchive"
auth=(
  -allowProvisioningUpdates
  -authenticationKeyPath "$RUNNER_TEMP/private_keys/AuthKey_${ASC_KEY_ID}.p8"
  -authenticationKeyID "$ASC_KEY_ID"
  -authenticationKeyIssuerID "$ASC_ISSUER_ID"
)

xcodebuild archive \
  -project "$project" \
  -scheme "Octarine Web Clipper" \
  -configuration Release \
  -destination "generic/platform=macOS" \
  -archivePath "$archive" \
  DEVELOPMENT_TEAM="$TEAM_ID" \
  MARKETING_VERSION="$VERSION" \
  CURRENT_PROJECT_VERSION="$BUILD_NUMBER" \
  "${auth[@]}"

cat > "$RUNNER_TEMP/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key>
  <string>app-store-connect</string>
  <key>destination</key>
  <string>upload</string>
  <key>teamID</key>
  <string>${TEAM_ID}</string>
  <key>signingStyle</key>
  <string>automatic</string>
  <key>manageAppVersionAndBuildNumber</key>
  <false/>
</dict>
</plist>
PLIST

xcodebuild -exportArchive \
  -archivePath "$archive" \
  -exportOptionsPlist "$RUNNER_TEMP/ExportOptions.plist" \
  -exportPath "$RUNNER_TEMP/export" \
  "${auth[@]}"

echo "Uploaded Octarine Web Clipper $VERSION ($BUILD_NUMBER) to App Store Connect."
