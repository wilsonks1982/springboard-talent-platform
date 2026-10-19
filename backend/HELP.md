# Deployment Documentation

### Environment Variables
DB_PATH
/home/site/wwwroot/db/apidb

STORAGE_UPLOAD_DIR
/home/site/wwwroot/springboard-uploads


az webapp deploy 

az webapp deploy --resource-group rg1 --name testjava --src-path ./target/springboard-api-backend-1.0.0.jar --type jar
