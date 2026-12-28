\set ON_ERROR_STOP on
\getenv ro_password MARUMIE_WEBAPP_RO_PASSWORD
ALTER ROLE marumie_webapp_ro PASSWORD :'ro_password';
\unset ro_password
