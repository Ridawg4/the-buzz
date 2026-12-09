package com.teamwhite.thebuzz.Services;

import com.teamwhite.thebuzz.Repositories.ShowRepository;
import com.teamwhite.thebuzz.Resources.ResourcePaths;
import com.teamwhite.thebuzz.model.DJ;
import com.teamwhite.thebuzz.model.Show;

import jakarta.json.Json;
import jakarta.json.JsonArray;
import jakarta.json.JsonArrayBuilder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.MalformedURLException;
import java.sql.Date;
import java.sql.Time;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.logging.Logger;

/**
 * Service for creating, modifying, deleting,
 * and viewing radio shows and showtimes.
 */
@Service
public class ShowService {

    private final ShowRepository showRepository;
    private final EpisodeService episodeService;
    private final DjService djService;
    private final ShowLikeService showLikeService;

    // Constructor connects the service to the repository
    public ShowService(ShowRepository showRepository, EpisodeService episodeService, DjService djService,
                       ShowLikeService showLikeService) {
        this.showRepository = showRepository;
        this.episodeService = episodeService;
        this.djService = djService;
        this.showLikeService = showLikeService;
    }

    /**
     * Creates a new radio show listing.
     */
    public boolean createShow(Show show) {

        validateShow(show);

        // New shows are visible by default

        try {
            showRepository.save(show);
        } catch (Exception e) {
            Logger.getGlobal().info("Saving failed");
        }

        Executors.defaultThreadFactory().newThread(() ->  {
                episodeService.createEpisode(show.getShowId());
        }).start();

        return true;
    }

    /**
     * Modifies an existing radio show listing.
     */
    @Transactional
    public boolean updateShow(UUID showId, Show updatedShow) {

        if (showId == null) {
            throw new IllegalArgumentException(
                "Show ID cannot be null"
            );
        }

        validateShow(updatedShow);

        Show existingShow = showRepository.findById(showId)
                .orElse(null);

        if (existingShow == null) {
            return false;
        }

        existingShow.setTitle(updatedShow.getTitle());
        existingShow.setDescription(updatedShow.getDescription());
        existingShow.setDjId(updatedShow.getDjId());
        existingShow.setStartTime(updatedShow.getStartTime());
        existingShow.setEndTime(updatedShow.getEndTime());
        existingShow.setShowDate(updatedShow.getShowDate());

        // Preserve the existing visibility status

        showRepository.save(existingShow);

        return true;
    }

    /**
     * Changes the visibility of a show
     */
    @Transactional
    public boolean changeVisibility(UUID showId, boolean visibility) {

        if (showId == null) {
            throw new IllegalArgumentException(
                "Show ID cannot be null"
            );
        }

        Show existingShow = showRepository.findById(showId)
                .orElse(null);

        if (existingShow == null) {
            return false;
        }

        existingShow.setIsVisible(visibility);

        showRepository.save(existingShow);

        return true;
    }

    /**
     * Deletes an existing radio show listing.
     */
    @Transactional
    public boolean deleteShow(UUID showId) {

        if (showId == null) {
            throw new IllegalArgumentException(
                "Show ID cannot be null"
            );
        }

        if (!showRepository.existsById(showId)) {
            return false;
        }

        showLikeService.deleteAllLikesForShow(showId.toString());
        showRepository.deleteById(showId);
        episodeService.deleteEpisode(showId);

        return true;
    }

    /**
     * Retrieves all radio shows from the database.
     */
    @Transactional(readOnly = true)
    public List<Show> getAllShows() {

        List<Show> shows = new ArrayList<>();

        showRepository.findAll().forEach(shows::add);

        return shows;
    }
    /**
     * Retrieves a specific radio show by its ID.
     */
    @Transactional(readOnly = true)
    public Show getShowById(UUID showId) {

        if (showId == null) {
            throw new IllegalArgumentException(
                "Show ID cannot be null"
            );
        }

        return showRepository.findById(showId)
                .orElse(null);
    }

    public Show[] getShowsByDjId(UUID djId) {
        List<Object[]> results = showRepository.getShowByDjId(djId.toString());

        if(results.isEmpty()) {
            return null;
        }

        Show[] shows = new Show[results.size()];

        for(int i = 0; i < shows.length; i++) {
            Object[] currShow = results.get(i);

            shows[i] = new Show(UUID.fromString((String) currShow[0]), (String) currShow[1],
                    (String) currShow[2], UUID.fromString((String) currShow[3]), (LocalTime) currShow[4],
                    (LocalTime) currShow[5], (short) currShow[6], (boolean) currShow[7], (boolean) currShow[8]);
        }

        return shows;
    }

    /**
     * Retrieves a specific radio show by its ownerID.
     */
    @Transactional(readOnly = true)
    public JsonArray getShowsByUserId(UUID userId) {

        if (userId == null) {
            throw new IllegalArgumentException(
                    "Show ID cannot be null"
            );
        }

        Optional<DJ> potentialDj = djService.getDJProfileByUserId(userId);

        if(potentialDj.isEmpty()) {
            return null;
        }

        List<Object[]> results = showRepository.getShowByDjId(potentialDj.get().getDjId().toString());

        if(results.isEmpty()) {
            return null;
        }

        Show[] shows = new Show[results.size()];

        for(int i = 0; i < shows.length; i++) {
            Object[] currShow = results.get(i);

            shows[i] = new Show(UUID.fromString((String) currShow[0]), (String) currShow[1],
                    (String) currShow[2], UUID.fromString((String) currShow[3]), (LocalTime) currShow[4],
                    (LocalTime) currShow[5], (short) currShow[6], (boolean) currShow[7], (boolean) currShow[8]);
        }

        JsonArrayBuilder arrBuilder = Json.createArrayBuilder();
        for(Show show : shows) {
            arrBuilder.add(show.asJsonObject(true));
        }

        return arrBuilder.build();
    }

    /**
     * Retrieves visible shows ordered by date and start time.
     */
    @Transactional(readOnly = true)
    public List<Show> getShowSchedule() {

        List<Show> shows = getAllShows();

        // Only display visible shows
        shows.removeIf(show ->
            !Boolean.TRUE.equals(show.getIsVisible())
        );

        // Sort by show date, then start time
        shows.sort(
            Comparator.comparing(
                Show::getShowDate,
                Comparator.nullsLast(
                    Comparator.naturalOrder()
                )
            ).thenComparing(
                Show::getStartTime,
                Comparator.nullsLast(
                    Comparator.naturalOrder()
                )
            )
        );

        return shows;
    }

    public void modifyShowAudioStatus(UUID showId, boolean isAudioPresent) {
        showRepository.updateHasEpisodeAudioByShowId(showId.toString(), isAudioPresent);
    }

    /**
     * Validates show information before creating or updating.
     */
    private void validateShow(Show show) {

        if (show == null) {
            throw new IllegalArgumentException(
                "Show information cannot be null"
            );
        }

        if (show.getTitle() == null ||
                show.getTitle().isBlank() ||
                show.getTitle().length() > 255) {

            throw new IllegalArgumentException(
                "Show title must be between 1 and 255 characters"
            );
        }

        if (show.getDescription() != null &&
                show.getDescription().length() > 1000) {

            throw new IllegalArgumentException(
                "Description cannot exceed 1000 characters"
            );
        }

        if (show.getDjId() == null) {
            throw new IllegalArgumentException(
                "DJ ID cannot be null"
            );
        }

        if (show.getShowDate() == -1) {
            throw new IllegalArgumentException(
                "Show date cannot be null"
            );
        }

        if (show.getStartTime() == null ||
                show.getEndTime() == null) {

            throw new IllegalArgumentException(
                "Start and end times are required"
            );
        }

        if (!show.getEndTime().after(show.getStartTime())) {
            throw new IllegalArgumentException(
                "End time must be after start time"
            );
        }
    }
}
