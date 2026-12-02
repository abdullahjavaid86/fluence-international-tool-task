#!/usr/bin/env bash
# Imports the SMTP credential and LendLoop workflows into the running n8n container, then publishes them.
set -euo pipefail
cd "$(dirname "$0")/.."

workflows=(lendloopErrorWf1 lendloopSendMail lendloopLoanEvt1 lendloopOverdue1)

# Built inside the container from its own env, so SMTP secrets never touch a file in the repo.
docker compose exec -T n8n sh -c '
  node -e "
    const e = process.env;
    console.log(JSON.stringify([{
      id: \"lendloopSmtpCred\", name: \"LendLoop SMTP\", type: \"smtp\",
      data: { host: e.SMTP_HOST, port: Number(e.SMTP_PORT), user: e.SMTP_USER || \"\", password: e.SMTP_PASSWORD || \"\",
              secure: e.SMTP_SECURE === \"true\", disableStartTls: e.SMTP_SECURE !== \"true\" }
    }]));
  " > /tmp/smtp.json
  n8n import:credentials --input=/tmp/smtp.json
  rm /tmp/smtp.json
  n8n import:workflow --separate --input=/lendloop/workflows
'

for id in "${workflows[@]}"; do
  docker compose exec -T n8n n8n publish:workflow --id="$id"
done

docker compose restart n8n
