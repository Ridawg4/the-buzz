
package com.teamwhite.thebuzz.Controllers.API.V1;

import com.teamwhite.thebuzz.Services.DjService;
import com.teamwhite.thebuzz.Services.EpisodeService;
import com.teamwhite.thebuzz.Services.ShowService;
import com.teamwhite.thebuzz.model.BuzzUser;
import com.teamwhite.thebuzz.model.DJ;
import com.teamwhite.thebuzz.model.Show;
import com.teamwhite.thebuzz.model.SessionPermissions;
import com.teamwhite.thebuzz.Resources.PermissionValues;
import com.teamwhite.thebuzz.Resources.PermissionNames;

import jakarta.json.JsonArray;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Permission;
import java.sql.Date;
import java.sql.Time;
import java.util.Optional;
import java.util.UUID;
import java.util.List;
import java.util.logging.Logger;

/**
 * Controller for creating, modifying, deleting,
 * and viewing radio shows and showtimes.
 */
@RestController
@RequestMapping("/api/v1/shows")
public class ShowController {

    private final ShowService showService;
    private final DjService djService;
    private final EpisodeService episodeService;

    // Constructor connects controller to service
    public ShowController(ShowService showService, DjService djService, EpisodeService episodeService) {
        this.showService = showService;
        this.djService = djService;
        this.episodeService = episodeService;
    }

    /**
     * Test endpoint.
     */
    @GetMapping("/test")
    public String testShowEndpoint() {
        return "Show controller is working!";
    }

    /**
     * Checks if a user has an allowed permission.
     */
    private boolean hasPermission(
            BuzzUser user,
            String permissionName) {

        return user.getAuthorities().stream()
                .filter(SessionPermissions.class::isInstance)
                .map(SessionPermissions.class::cast)
                .anyMatch(permissions ->
                        PermissionValues.ALLOWED.equals(
                                permissions.getPermission(permissionName)
                        ));
    }

    /**
     * Retrieves all radio shows.
     */
    @GetMapping
    public ResponseEntity<List<Show>> getAllShows() {

        List<Show> shows = showService.getAllShows();

        return ResponseEntity.ok(shows);
    }

    /**
     * Retrieves a specific radio show by its ID.
     */
    @GetMapping("/{showId}")
    public ResponseEntity<Show> getShowById(
            @PathVariable UUID showId) {

        Show show = showService.getShowById(showId);

        if (show == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(show);
    }

    /**
     * Retrieves a specific radio show by its ID.
     */
    @GetMapping("/owned-shows")
    public ResponseEntity<String> getShowByUserId(
            @RequestParam UUID userId) {

        JsonArray shows = showService.getShowsByUserId(userId);

        if (shows == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(shows.toString());
    }

    /**
     * Retrieves visible shows ordered by
     * their scheduled date and start time.
     */
    @GetMapping("/schedule")
    public ResponseEntity<List<Show>> getShowSchedule() {

        List<Show> schedule = showService.getShowSchedule();

        return ResponseEntity.ok(schedule);
    }

    /**
     * Creates a new radio show listing.
     */
    @PostMapping("/create-show")
    public ResponseEntity<String> createShow(
            @RequestParam String showName, @RequestParam String showDesc,
            @RequestParam String dayOfWeek, @RequestParam String showStartTime,
            @RequestParam String showEndTime,
            @RequestParam(required = false) String owner,
            Authentication authentication) {


        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        if (!PermissionValues.IF_NOT_EXCEEDED_LIMIT.equals(user.getPermissions().getPermission("CAN_CREATE_SHOW_LISTING"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to create show listings.");
        }

        if(owner != null && !owner.isEmpty()) {
            if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_CREATE_ANY_SHOW_LISTING"))) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body("You do not have permission to create show listings for others.");
            }

            Show newShow;
            try {
                newShow = new Show(showName, showDesc, UUID.fromString(owner),
                        Time.valueOf(showStartTime  + ":00"), Time.valueOf(showEndTime  + ":00"), Integer.parseInt(dayOfWeek));
            } catch(Exception e) {
                return ResponseEntity
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Failed to create show. Reason: " + e.getMessage());
            }

            try {
                boolean created = showService.createShow(newShow);

                if (!created) {
                    return ResponseEntity
                            .status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body("Failed to create show. Reason: Show was not persisted to storage");
                }

                return ResponseEntity
                        .status(HttpStatus.CREATED)
                        .body("Show created successfully!");

            } catch (IllegalArgumentException exception) {
                Logger.getGlobal().info(exception.getMessage());
                return ResponseEntity
                        .badRequest()
                        .body(exception.getMessage());
            }
        }


            Optional<DJ> potentialDjProfile = djService.getDJProfileByUserId(UUID.fromString(user.getUserId()));

            if(potentialDjProfile.isEmpty()) {
                return ResponseEntity
                        .status(HttpStatus.BAD_REQUEST)
                        .body("You do not have a DJ profile to create this show under");
            }
        Show newShow;
            try {
                newShow = new Show(showName, showDesc, potentialDjProfile.get().getDjId(),
                        Time.valueOf(showStartTime  + ":00"), Time.valueOf(showEndTime  + ":00"), Integer.parseInt(dayOfWeek));
            } catch(Exception e) {
                return ResponseEntity
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Failed to create show. Reason: " + e.getMessage());
            }

        try {
            boolean created = showService.createShow(newShow);

            if (!created) {
                return ResponseEntity
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Failed to create show. Reason: Show was not persisted to storage");
            }

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body("Show created successfully!");

        } catch (IllegalArgumentException exception) {
            Logger.getGlobal().info(exception.getMessage());
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    /**
     * Modifies an existing radio show listing.
     */
    @PostMapping("/modify-show")
    public ResponseEntity<String> updateShow(
            Authentication authentication,
            @RequestParam UUID showId,
            @RequestParam String title,
            @RequestParam String description,
            @RequestParam String startTime,
            @RequestParam String endTime,
            @RequestParam String dayOfWeek) {

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        if (!PermissionValues.IF_OWNER.equals(user.getPermissions().getPermission("CAN_MODIFY_SHOW_LISTING"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to modify show listings.");
        }

        Optional<DJ> potentialDjProfile = djService.getDJProfileByUserId(UUID.fromString(user.getUserId()));

        if(potentialDjProfile.isEmpty()) {
            if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_MODIFY_ANY_SHOW_LISTING"))) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body("You do not have permission to modify other peoples show listings.");
            } else {

                try {
                    boolean updated = showService.updateShow(
                            showId,
                            new Show(title, description, showService.getShowById(showId).getDjId(),
                                    Time.valueOf(startTime + ":00"), Time.valueOf(endTime + ":00"), Integer.parseInt(dayOfWeek))
                    );

                    if (!updated) {
                        return ResponseEntity
                                .status(HttpStatus.NOT_FOUND)
                                .body("Show not found.");
                    }

                    return ResponseEntity.ok(
                            "Show updated successfully!");

                } catch (IllegalArgumentException exception) {
                    exception.printStackTrace();
                    return ResponseEntity
                            .badRequest()
                            .body(exception.getMessage());
                }
            }
        }

        DJ djProfile = potentialDjProfile.get();

        if(!showService.getShowById(showId).getDjId().equals(djProfile.getDjId())) {
            if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_MODIFY_ANY_SHOW_LISTING"))) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body("You do not have permission to modify other peoples show listings.");
            }

            try {
                boolean updated = showService.updateShow(
                        showId,
                        new Show(title, description, showService.getShowById(showId).getDjId(),
                                Time.valueOf(startTime + ":00"), Time.valueOf(endTime + ":00"), Integer.parseInt(dayOfWeek))
                );

                if (!updated) {
                    return ResponseEntity
                            .status(HttpStatus.NOT_FOUND)
                            .body("Show not found.");
                }

                return ResponseEntity.ok(
                        "Show updated successfully!");

            } catch (IllegalArgumentException exception) {
                exception.printStackTrace();
                return ResponseEntity
                        .badRequest()
                        .body(exception.getMessage());
            }
        }

        try {
            boolean updated = showService.updateShow(
                    showId,
                    new Show(title, description, potentialDjProfile.get().getDjId(),
                            Time.valueOf(startTime), Time.valueOf(endTime), Integer.parseInt(dayOfWeek))
            );

            if (!updated) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("Show not found.");
            }

            return ResponseEntity.ok(
                    "Show updated successfully!");

        } catch (IllegalArgumentException exception) {
            Logger.getGlobal().info(exception.getMessage());
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    /**
     * Makes a hidden show visible on the public schedule again.
     */
    @PostMapping("/change-show-visibility")
    public ResponseEntity<String> showShow(
            Authentication authentication,
            @RequestParam UUID showId,
            @RequestParam String visibility) {

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_MODIFY_SHOW_SCHEDULE_VISIBILITY"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to change show visibility.");
        }

        try {
            boolean visible = showService.changeVisibility(showId, Boolean.parseBoolean(visibility));

            if (!visible) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("Show not found.");
            }

            return ResponseEntity.ok(
                    ( Boolean.getBoolean(visibility)) ? "Show is visible on the public schedule again!" :
                            "Show is hidden on the public schedule again!");

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    /**
     * Deletes an existing radio show listing.
     */
    @PostMapping("/delete-show")
    public ResponseEntity<String> deleteShow(
            Authentication authentication,
            @RequestParam UUID showId) {

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        Optional<DJ> potentialDjProfile = djService.getDJProfileByUserId(UUID.fromString(user.getUserId()));

        if(potentialDjProfile.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("You do not have a DJ profile to delete shows");
        }

        DJ djProfile = potentialDjProfile.get();

        if (!PermissionValues.IF_OWNER.equals(user.getPermissions().getPermission("CAN_DELETE_SHOW_LISTING"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to delete show listings.");
        }
        try {
            if (!showService.getShowById(showId).getDjId().equals(djProfile.getDjId())) {
                if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_DELETE_ANY_SHOW_LISTING"))) {
                    return ResponseEntity
                            .status(HttpStatus.FORBIDDEN)
                            .body("You do not have permission to modify other peoples show listings.");
                }
            }
        } catch (NullPointerException nullPointer) {
            return ResponseEntity
                    .badRequest()
                    .body("This show no longer exists");
        }

        try {
            boolean deleted = showService.deleteShow(showId);

            if (!deleted) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("Show not found.");
            }

            return ResponseEntity.ok(
                    "Show deleted successfully!");

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @PostMapping("/delete-show-audio")
    public ResponseEntity<String> deleteShowAudio(
            Authentication authentication,
            @RequestParam String showId) {

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        if (!PermissionValues.IF_OWNER.equals(user.getPermissions().getPermission("CAN_DELETE_PRERECORDED_SHOW_AUDIO"))) {
            if (PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_DELETE_ANY_PRERECORDED_SHOW_AUDIO"))) {
                try {
                    boolean deleted = episodeService.deleteEpisodeAudio(showId);

                    if (!deleted) {
                        return ResponseEntity
                                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body("Show audio not found");
                    }
                    showService.modifyShowAudioStatus(UUID.fromString(showId), false);

                    return ResponseEntity.ok(
                            "Show deleted successfully!");

                } catch (IllegalArgumentException exception) {
                    return ResponseEntity
                            .badRequest()
                            .body(exception.getMessage());
                }
            }

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to delete show audio.");
        }

        try {
            boolean deleted = episodeService.deleteEpisodeAudio(showId);

            if (!deleted) {
                return ResponseEntity
                        .status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Show audio not found");
            }
            showService.modifyShowAudioStatus(UUID.fromString(showId), false);

            return ResponseEntity.ok(
                    "Show deleted successfully!");

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }
}
