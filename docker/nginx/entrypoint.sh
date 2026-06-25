#!/bin/sh
set -eu

if [ "${TPT_ENABLE_HTTPS:-false}" = "true" ]; then
  envsubst '${TPT_HOSTNAME}' < /etc/nginx/https.conf.template > /etc/nginx/conf.d/default.conf
else
  envsubst '${TPT_HOSTNAME}' < /etc/nginx/http.conf.template > /etc/nginx/conf.d/default.conf
fi

exec nginx -g 'daemon off;'