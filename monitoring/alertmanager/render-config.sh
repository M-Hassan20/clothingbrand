#!/bin/sh
set -eu

SMTP_HOST_VAL="${ALERT_SMTP_HOST:-${EMAIL_HOST:-smtp.hostinger.com}}"
SMTP_PORT_VAL="${ALERT_SMTP_PORT:-${EMAIL_PORT:-465}}"
SMTP_USER_VAL="${ALERT_SMTP_USERNAME:-${EMAIL_ADDRESS:-info@hausofhafsah.com}}"
SMTP_PASS_VAL="${ALERT_SMTP_PASSWORD:-${EMAIL_PASSWORD:-changeme}}"
SMTP_FROM_VAL="${ALERT_EMAIL_FROM:-${SMTP_USER_VAL}}"
ALERT_TO_VAL="${ALERT_EMAIL_TO:-${SMTP_USER_VAL}}"

# Port 465 uses implicit TLS (require_tls: false in Alertmanager); port 587 uses STARTTLS (require_tls: true)
if [ "$SMTP_PORT_VAL" = "465" ]; then
  REQUIRE_TLS="false"
else
  REQUIRE_TLS="${ALERT_SMTP_REQUIRE_TLS:-true}"
fi

escape_sed() {
  printf '%s' "$1" | sed -e 's/[\/&|]/\\&/g'
}

sed \
  -e "s|__SMTP_HOST__|$(escape_sed "$SMTP_HOST_VAL")|g" \
  -e "s|__SMTP_PORT__|$(escape_sed "$SMTP_PORT_VAL")|g" \
  -e "s|__SMTP_FROM__|$(escape_sed "$SMTP_FROM_VAL")|g" \
  -e "s|__SMTP_USERNAME__|$(escape_sed "$SMTP_USER_VAL")|g" \
  -e "s|__SMTP_PASSWORD__|$(escape_sed "$SMTP_PASS_VAL")|g" \
  -e "s|__SMTP_REQUIRE_TLS__|$(escape_sed "$REQUIRE_TLS")|g" \
  -e "s|__ALERT_EMAIL_TO__|$(escape_sed "$ALERT_TO_VAL")|g" \
  /templates/alertmanager.yml.tmpl > /etc/alertmanager/alertmanager.yml

echo "Rendered /etc/alertmanager/alertmanager.yml for recipient ${ALERT_TO_VAL} via ${SMTP_HOST_VAL}:${SMTP_PORT_VAL} (require_tls=${REQUIRE_TLS})"
