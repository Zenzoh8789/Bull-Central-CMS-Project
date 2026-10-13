# CMS media storage

Uploaded image/PDF bytes are stored on VPS disk, not in MySQL BLOB columns or source assets. MySQL cms_media stores URL, original name, MIME type, byte size, owner dealer and creator.

Docker: MEDIA_DIR=/app/uploads with the persistent cms_uploads named volume. Rebuilds/restarts keep this volume. Back up both the MySQL database and this upload volume together; do not remove the volume during deployment.

Native API: the default directory is the current service user's ~/.bull-cms/uploads, outside the repository. Set an absolute MEDIA_DIR (e.g. /srv/bull-cms/uploads on VPS) for a dedicated service-owned storage directory. Old native ./uploads URLs have read-only compatibility.

New files: /uploads/common/UUID.ext or /uploads/dealer-ID/UUID.ext. Existing flat URLs remain valid. Dealer content editor uploads supply selected dealer ID; dealer admins cannot upload for other dealers. Shared uploads remain available across dealers. Previously shared uploads are preserved, not automatically reassigned.

GET /api/admin/media?limit=100&before=ID&dealerId=ID returns at most 200 files, newest first. before uses keyset pagination. Dealer admins see only their dealer plus shared files. The Media library provides Previous/Next pagination.

Limits: 10 MB/file; PNG/JPEG/WebP/PDF contents are signature-checked. Uploads use random UUIDs and exclusive file creation. A failed DB insert removes its new file.

Capacity depends on actual image sizes, uploads per dealer, disk/RAM and request concurrency. Supporting 1,000 dealer records is not a claim that 1,000 simultaneous 10 MB uploads were load-tested. Monitor disk usage and configure backups before production.
