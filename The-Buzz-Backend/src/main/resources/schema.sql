# order modified from the schemas so the referenced keys are created before being referenced

# UUID converts to BINARY(16) and is converted back at request
# To generate a UUID to put in a table, when inserting into the table, use UUID_TO_BIN(UUID())
# UUID() will generate a new UUID, and UUID_TO_BIN() will convert that UUID to BINARY

CREATE DATABASE development;

USE development;

CREATE TABLE IF NOT EXISTS  users (
    user_id BINARY(16) NOT NULL PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    oauth_key VARCHAR(255),
    join_date TIMESTAMP,
    user_desc VARCHAR(255),
    full_name VARCHAR(255),
    user_pfp_location VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    favorites JSON,
    volume_settings JSON,
    notification_settings JSON,
    permissionGroup INT NOT NULL,

    FOREIGN KEY (permissionGroup)
        REFERENCES permissions(permission_id)
);

CREATE INDEX index_email ON development.users(email);

CREATE TABLE IF NOT EXISTS  permissions (
    permission_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    permissions_name VARCHAR(50) NOT NULL,
    permission_desc VARCHAR(255),
    permissions JSON NOT NULL,
    created_by BINARY(16) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    isDefaultPermissionGroup BOOL DEFAULT FALSE,

    FOREIGN KEY (created_by)
        REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS  djs (
    dj_id BINARY(16) PRIMARY KEY,
    user_id BINARY(16) NOT NULL,
    dj_name VARCHAR(255) NOT NULL,
    genre VARCHAR(255),
    dj_pfp_location VARCHAR(255),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS  shows (
    show_id BINARY(16) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(1000),
    dj_id BINARY(16) NOT NULL,
    start_time TIME,
    end_time TIME,
    show_date SMALLINT,
    is_visible BOOLEAN DEFAULT FALSE,
    has_episode_audio BOOLEAN DEFAULT FALSE,

    FOREIGN KEY (dj_id)
        REFERENCES djs(dj_id)
);

CREATE TABLE IF NOT EXISTS show_likes (
    user_id BINARY(16) NOT NULL,
    show_id BINARY(16) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, show_id),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id),

    FOREIGN KEY (show_id)
        REFERENCES shows(show_id)
);

CREATE TABLE IF NOT EXISTS account_moderation (
    moderation_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id BINARY(16) NOT NULL,
    moderation_desc VARCHAR(255),
    date_applied TIMESTAMP,
    moderator_applied_action BINARY(16) NOT NULL,
    moderation_severity VARCHAR(50),
    date_expires TIMESTAMP,
    is_acknowledged BOOL DEFAULT FALSE,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
);
#self referencing itself allowing one comment to reply to another comment
CREATE TABLE IF NOT EXISTS  comments (
    comment_id INTEGER PRIMARY KEY,
    content_type VARCHAR(50) NOT NULL,
    user_id BINARY(16) NOT NULL,
    post_id BINARY(16) NOT NULL,
    reply_id INTEGER,
    comment_content VARCHAR(1000) NOT NULL,
    last_updated TIMESTAMP,
    created_at TIMESTAMP NOT NULL,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id),

    FOREIGN KEY (reply_id)
        REFERENCES comments(comment_id)
);

CREATE TABLE IF NOT EXISTS sessions (
    session_id BINARY(16) PRIMARY KEY NOT NULL UNIQUE,
    creation_time TIMESTAMP NOT NULL,
    expiry_time TIMESTAMP NOT NULL,
    permissions JSON,
    attributes JSON
);

CREATE TABLE IF NOT EXISTS session_info (
    session_id BINARY(16) PRIMARY KEY NOT NULL UNIQUE,
    owner_id BINARY(16),
    needs_refresh BOOL NOT NULL DEFAULT FALSE,
    needs_to_delete_auth BOOL NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS active_reports (
    report_id INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    content_type VARCHAR(25) NOT NULL,
    content_uuid_id BINARY(16),
    content_int_id INT,
    user_who_reported BINARY(16),
    date_reported TIMESTAMP NOT NULL,
    reason VARCHAR(150) NOT NULL
);

CREATE TABLE IF NOT EXISTS handled_reports (
    report_id INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
    original_report JSON NOT NULL,
    handler_id BINARY(16) NOT NULL,
    report_response VARCHAR(25) NOT NULL,
    response_explanation VARCHAR(150) NOT NULL,
    date_handled TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS episodes (
    episode_id BINARY(16) NOT NULL PRIMARY KEY,
    show_id BINARY(16) NOT NULL,
    show_audio_folder_path VARCHAR(255) NOT NULL,
    episode_details JSON
);

CREATE USER "credentialsReader"@"localhost" IDENTIFIED BY "testingpassword";
CREATE USER "credentialsWriter"@"localhost" IDENTIFIED BY "testingpassword";

GRANT SELECT ON development.users TO 'credentialsReader'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON development.users TO 'credentialsWriter'@'localhost';
