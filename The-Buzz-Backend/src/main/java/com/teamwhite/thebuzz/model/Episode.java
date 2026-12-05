package com.teamwhite.thebuzz.model;

import com.teamwhite.thebuzz.Resources.ResourcePaths;
import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.Type;
import org.hibernate.type.SqlTypes;
import org.springframework.data.relational.core.mapping.Column;

import java.io.StringReader;
import java.util.UUID;

@Entity
public class Episode {
    @Id
    @Column("episode_id")
    private UUID episodeId;
    @Column("show_id")
    private UUID showId;
    @Column("show_audio_folder_path")
    private String showAudioFolderPath;
    @Column("episode_details")
    @JdbcTypeCode(SqlTypes.JSON)
    private JsonObject episodeDetails;

    public Episode() {}

    public Episode(String episodeId, String showId, String showAudioFolderPath, String episodeDetails) {
        this.episodeId = UUID.fromString(episodeId);
        this.showId = UUID.fromString(showId);
        this.showAudioFolderPath = showAudioFolderPath;
        this.episodeDetails = Json.createReader(new StringReader(episodeDetails)).readObject();
    }

    public Episode(String episodeId, String showId, String showAudioFolderPath) {
        this.episodeId = UUID.fromString(episodeId);
        this.showId = UUID.fromString(showId);
        this.showAudioFolderPath = showAudioFolderPath;
        this.episodeDetails = JsonObject.EMPTY_JSON_OBJECT;
    }

    public String getEpisodeId() {
        return episodeId.toString();
    }

    public String getShowId() {
        return showId.toString();
    }

    public String getShowAudioFolderPath() {
        return showAudioFolderPath + ResourcePaths.SEPARATOR;
    }

    public JsonObject getEpisodeDetails() {
        return episodeDetails;
    }
}
