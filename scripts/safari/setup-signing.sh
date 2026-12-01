#!/usr/bin/env bash
# CI only: puts the Apple signing certificates in a temporary keychain and the
# App Store Connect API key where xcodebuild looks for it.
set -euo pipefail

: "${CERTIFICATES_P12:?APPLE_CERTIFICATES_P12 secret is not set}"
: "${CERTIFICATES_PASSWORD:?APPLE_CERTIFICATES_PASSWORD secret is not set}"
: "${ASC_KEY_P8:?ASC_KEY_P8 secret is not set}"
: "${ASC_KEY_ID:?ASC_KEY_ID secret is not set}"

keychain="$RUNNER_TEMP/signing.keychain-db"
keychain_password=$(openssl rand -base64 24)

echo "$CERTIFICATES_P12" | base64 --decode > "$RUNNER_TEMP/certificates.p12"

security create-keychain -p "$keychain_password" "$keychain"
security set-keychain-settings -lut 21600 "$keychain"
security unlock-keychain -p "$keychain_password" "$keychain"
security import "$RUNNER_TEMP/certificates.p12" -k "$keychain" \
  -P "$CERTIFICATES_PASSWORD" -A -t cert -f pkcs12
security set-key-partition-list -S apple-tool:,apple: -k "$keychain_password" "$keychain" >/dev/null
# Put the signing keychain first in the search list, keeping the login keychain.
# shellcheck disable=SC2046 # one keychain path per word
security list-keychains -d user -s "$keychain" $(security list-keychains -d user | tr -d '"')
rm "$RUNNER_TEMP/certificates.p12"

echo "Signing identities:"
security find-identity -v "$keychain"

mkdir -p "$RUNNER_TEMP/private_keys"
echo "$ASC_KEY_P8" > "$RUNNER_TEMP/private_keys/AuthKey_${ASC_KEY_ID}.p8"
