
package com.teamwhite.thebuzz.model;

import java.sql.Date;
import java.sql.Time;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.UUID;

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

    public Show() {}

    public Show(UUID showId, String title, String description, UUID djId,
                Time startTime, Time endTime, int showDate, boolean isVisible) {
        this.showId = showId;
        this.title = title;
        this.description = description;
        this.djId = djId;
        this.startTime = startTime;
        this.endTime = endTime;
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
}
