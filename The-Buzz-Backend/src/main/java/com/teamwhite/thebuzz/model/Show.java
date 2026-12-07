
package com.teamwhite.thebuzz.model;

import java.sql.Date;
import java.sql.Time;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Optional;
import java.util.UUID;

import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.json.JsonObjectBuilder;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "shows", schema = "development")
public class Show {

    @Id
    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "show_id", columnDefinition = "BINARY(16)")
    private UUID showId;

    @Column(name = "title")
    private String title;

    @Column(name = "description")
    private String description;

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "dj_id", columnDefinition = "BINARY(16)")
    private UUID djId;

    @Column(name = "start_time")
    private Time startTime;

    @Column(name = "end_time")
    private Time endTime;

    @Column(name = "show_date")
    private int showDate;

    @Column(name = "is_visible")
    private Boolean isVisible = true;

    @Column(name = "has_episode_audio")
    private Boolean hasEpisodeAudio = false;

    public Show() {}

    public Show(UUID showId, String title, String description, UUID djId,
                LocalTime startTime, LocalTime endTime, short showDate, boolean isVisible) {
        this.showId = showId;
        this.title = title;
        this.description = description;
        this.djId = djId;
        this.startTime = Time.valueOf(startTime);
        this.endTime = Time.valueOf(endTime);
        this.showDate = showDate;
        this.isVisible = isVisible;
    }

    public Show(String title, String description, UUID djId,
                Time startTime, Time endTime, int showDate) {
        this.showId = UUID.randomUUID();
        this.title = title;
        this.description = description;
        this.djId = djId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.showDate = showDate;
        this.isVisible = true;
        this.hasEpisodeAudio = false;
    }

    public Show(UUID showId, String title, String description, UUID djId,
                LocalTime startTime, LocalTime endTime, short showDate, boolean isVisible, boolean hasEpisodeAudio) {
        this.showId = showId;
        this.title = title;
        this.description = description;
        this.djId = djId;
        this.startTime = Time.valueOf(startTime);
        this.endTime = Time.valueOf(endTime);
        this.showDate = showDate;
        this.isVisible = isVisible;
        this.hasEpisodeAudio = hasEpisodeAudio;
    }

    public UUID getShowId() {
        return showId;
    }

    public void setShowId(UUID showId) {
        this.showId = showId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public UUID getDjId() {
        return djId;
    }

    public void setDjId(UUID djId) {
        this.djId = djId;
    }

    public Time getStartTime() {
        return startTime;
    }

    public void setStartTime(Time startTime) {
        this.startTime = startTime;
    }

    public Time getEndTime() {
        return endTime;
    }

    public void setEndTime(Time endTime) {
        this.endTime = endTime;
    }

    public int getShowDate() {
        return showDate;
    }

    public void setShowDate(int showDate) {
        this.showDate = showDate;
    }

    public Boolean getIsVisible() {
        return isVisible;
    }

    public void setIsVisible(Boolean isVisible) {
        this.isVisible = isVisible;
    }

    public boolean getHasEpisodeAudio() {
        return hasEpisodeAudio;
    }

    public void setHasEpisodeAudio(boolean hasEpisodeAudio) {
        this.hasEpisodeAudio = hasEpisodeAudio;
    }

    public JsonObject asJsonObject() {
        JsonObjectBuilder builder = Json.createObjectBuilder();

        if(isVisible) {
            return builder.add("showId", showId.toString())
                    .add("title", title)
                    .add("description", description)
                    .add("djId", djId.toString())
                    .add("startTime", startTime.toString())
                    .add("endTime", endTime.toString())
                    .add("showWeekDay", showDate)
                    .add("isVisible", isVisible)
                    .add("hasEpisodeAudio", hasEpisodeAudio)
                    .build();
        } else {
            return null;
        }
    }

    public JsonObject asJsonObject(boolean isAdmin) {
        JsonObjectBuilder builder = Json.createObjectBuilder();

            return builder.add("showId", showId.toString())
                    .add("title", title)
                    .add("description", description)
                    .add("djId", djId.toString())
                    .add("startTime", startTime.toString())
                    .add("endTime", endTime.toString())
                    .add("showWeekDay", showDate)
                    .add("isVisible", isVisible)
                    .add("hasEpisodeAudio", hasEpisodeAudio)
                    .build();
    }
}
