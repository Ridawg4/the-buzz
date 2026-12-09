package com.teamwhite.thebuzz.Controllers.API.V1;

import com.teamwhite.thebuzz.Exceptions.InvalidAuthenticationPrincipalException;
import com.teamwhite.thebuzz.Exceptions.NoUserFoundException;
import com.teamwhite.thebuzz.Records.ContentTypes;
import com.teamwhite.thebuzz.Resources.PermissionNames;
import com.teamwhite.thebuzz.Resources.ResourcePaths;
import com.teamwhite.thebuzz.Services.*;
import com.teamwhite.thebuzz.model.*;
import jakarta.json.JsonArray;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.MalformedURLException;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.List;
import java.util.UUID;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/v1/content")
public class ContentController {
    private final ReportService reportService;
    private final UserService userService;
    private final AccountModerationService accountModerationService;
    private final ShowService showService;
    private final DjService djService;
    private final ShowLikeService showLikeService;
    private final CommentService commentService;
    private final CommentLikeService commentLikeService;

    public ContentController(
            ReportService reportService,
            UserService userService,
            AccountModerationService accountModerationService,
            ShowService showService, DjService djService, ShowLikeService showLikeService,
            CommentService commentService, CommentLikeService commentLikeService) {

        this.reportService = reportService;
        this.userService = userService;
        this.accountModerationService = accountModerationService;
        this.showService = showService;
        this.djService = djService;
        this.showLikeService = showLikeService;
        this.commentService = commentService;
        this.commentLikeService = commentLikeService;
    }

    @PostMapping("/report/report-content")
    public ResponseEntity<String> reportPost(@RequestParam String contentType,
                                             @RequestParam(required = false) String contentUUID,
                                             @RequestParam(required = false) String contentId,
                                             @RequestParam(required = false) String reporter,
                                             @RequestParam String reason,
                                             Authentication userAuth) {
        if(contentUUID == null && contentId == null) {
            ResponseEntity.badRequest().build();
        }
        ActiveReport receivedReport = null;

        if(reporter != null) {
            if(contentUUID != null) {
                receivedReport = new ActiveReport(contentType, contentUUID, reporter, reason);
            } else {
                receivedReport = new ActiveReport(contentType, Integer.parseInt(contentId), reporter, reason);
            }

        } else {
            if(contentUUID != null) {
                receivedReport = new ActiveReport(contentType, contentUUID, reason);
            } else {
                receivedReport = new ActiveReport(contentType, Integer.parseInt(contentId), reason);
            }
        }

        reportService.createReport(receivedReport);

        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    @GetMapping("audio/live")
    public ResponseEntity<Resource> getAudio() throws MalformedURLException {
        ResponseEntity<Resource> resp;

        /* An Optional<T> is a wrapper you can create to alert the programmer that an object
          or may not be present inside. This is a slightly nicer way to handle null objects */
        Optional<Resource> resourceOptional = LocalStorage.retrieveFileFromLocalStorage(
                ResourcePaths.LIVE_SEGMENTS_DIRECTORY, "live.m3u8");

        if(resourceOptional.isPresent()) {
            resp = new ResponseEntity<>(resourceOptional.get(), HttpStatus.OK);
            // HTTP standard indicate that .m3u8 files are returned with the type shown below
            resp.getHeaders().add(HttpHeaders.CONTENT_TYPE, ContentTypes.M3U8);

        } else {
            resp = new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        // Return the generated request
        return resp;
    }

    @GetMapping("audio/{filename}")
    public ResponseEntity<Resource> getLiveAudioSegment(@PathVariable String filename) throws MalformedURLException {
        ResponseEntity<Resource> resp;

        // Creates the Optional<T> received from local storage
        Optional<Resource> resourceOptional = LocalStorage.retrieveFileFromLocalStorage(
                ResourcePaths.LIVE_SEGMENTS_DIRECTORY, filename);

        if(resourceOptional.isPresent()) {
            // If the Optional<T> is not empty, send the file contained inside
            resp = new ResponseEntity<>(resourceOptional.get(), HttpStatus.OK);
            resp.getHeaders().add(HttpHeaders.CONTENT_TYPE, ContentTypes.MP3);

        } else {
            resp = new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        // Return the generated request
        return resp;
    }

    @GetMapping("audio/{resource}/{filename}")
    public ResponseEntity<Resource> getAudio(@PathVariable String filename, @PathVariable String resource) throws MalformedURLException {
        ResponseEntity<Resource> resp;

        // Creates the Optional<T> received from local storage
        Optional<Resource> resourceOptional = LocalStorage.retrieveFileFromLocalStorage(
                ResourcePaths.EPISODES_DIRECTORY + resource + ResourcePaths.SEPARATOR
                        + "Segments" + ResourcePaths.SEPARATOR, filename);

        if(resourceOptional.isPresent()) {
            // If the Optional<T> is not empty, send those files
            resp = new ResponseEntity<>(resourceOptional.get(), HttpStatus.OK);
            // Required by HTTP HLS standard, clients deny loading the files without this tag
            resp.getHeaders().add(HttpHeaders.CONTENT_TYPE, ContentTypes.M3U8);
        } else {
            // If file is not present, alert client of such
            resp = new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        return resp;
    }

    // Get all comments
    @GetMapping("/comment/get-all-comments")
    public List<Map<String, Object>> getAllComments() {
        return commentService.getAllComments();
    }

    @GetMapping("/comment/get-all-comments-by-post-and-type")
    public List<Map<String, Object>> getAllCommentsByPostIdAndContentType(
            @RequestParam String postId,
            @RequestParam String contentType
    ) {
        return commentService.getCommentsByPostIdAndContentType(UUID.fromString(postId), contentType);
    }

    @GetMapping("user/load-profile-info")
    public ResponseEntity<String> loadUserDetails(@RequestParam String userId) {
        if(userId == null) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
        try {
            BuzzUser dbUser = userService.getUserRecordByUserId(userId);
            ResponseEntity<String> response = new ResponseEntity<>(dbUser.getAccountDetailsWithoutSensitiveInfo().toString(),
                    HttpStatus.OK);
            response.getHeaders().add("Content-Type", ContentTypes.JSON);

            return response;
        } catch (NoUserFoundException exc) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("user/load-profile-picture")
    public ResponseEntity<Resource> loadProfilePicture(@RequestParam String userId) {
        ResponseEntity<Resource> resp;
        if(userId == null) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            String pathToPfp = userService.getUserRecordByUserId(userId).getUserPfpLocation();
            Optional<Resource> resourceOptional = LocalStorage.retrieveFileFromLocalStorage(pathToPfp);

            if(resourceOptional.isPresent()) {
                resp = new ResponseEntity<>(resourceOptional.get(), HttpStatus.OK);
                return resp;
            }
        } catch (IOException exc) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    private DjController.DJProfileResponse toPublicProfile(DJ dj, String[] showTitles) {

        return new DjController.DJProfileResponse(
                dj.getDjId(),
                dj.getDjName(),
                dj.getGenre(),
                dj.getDjPfpLocation(),
                showTitles
        );
    }

    /**
     * Retrieves all DJ profiles.
     * Returns only public information.
     */
    @GetMapping("/dj")
    public ResponseEntity<List<DjController.DJProfileResponse>> getAllDJProfiles() {
        List<DjController.DJProfileResponse> djs =
                djService.getAllDJProfiles()
                        .stream()
                        .map((dj) -> {
                            Show[] shows = showService.getShowsByDjId(dj.getDjId());
                            if(shows == null) {
                                return toPublicProfile(dj, new String[0]);
                            } else {
                                String[] showTitles = new String[shows.length];
                                for (int i = 0; i < showTitles.length; i++) {
                                    showTitles[i] = shows[i].getTitle();
                                }
                                return toPublicProfile(dj, showTitles);
                            }
                        })
                        .toList();

        return ResponseEntity.ok(djs);
    }

    /**
     * Retrieves a specific DJ profile by ID.
     */

    /**
     * Converts a DJ entity into a public response.
     * Excludes the linked user ID.
     */
    public DjController.DJProfileResponse toPublicProfile(DJ dj) {

        return new DjController.DJProfileResponse(
                dj.getDjId(),
                dj.getDjName(),
                dj.getGenre(),
                dj.getDjPfpLocation(),
                null
        );
    }

    @GetMapping("/dj/{djId}")
    public ResponseEntity<DjController.DJProfileResponse> getDJProfile(
            @PathVariable UUID djId) {

        Optional<DJ> dj = djService.getDJProfileById(djId);

        return dj
                .map(this::toPublicProfile)
                .map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.notFound().build());
    }

    @GetMapping("/dj/load-profile-picture")
    public ResponseEntity<Resource> loadDjProfilePicture(@RequestParam String djId,
    @RequestParam(required = false) String time) {
        ResponseEntity<Resource> resp;
        if(djId == null) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        try {
            Optional<DJ> potentialDj = djService.getDJProfileById(UUID.fromString(djId));

            if(potentialDj.isEmpty()) {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
            String pathToPfp = potentialDj.get().getDjPfpLocation();
            Optional<Resource> resourceOptional = LocalStorage.retrieveFileFromLocalStorage(pathToPfp);

            if(resourceOptional.isPresent()) {
                resp = new ResponseEntity<>(resourceOptional.get(), HttpStatus.OK);
                return resp;
            }
        } catch (IOException exc) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    @PostMapping("/action/acknowledge")
    public ResponseEntity<String> acknowledgeAction(@RequestParam String userId,
                                                    @RequestParam String reportId,
                                                    @RequestParam boolean isAcknowledged) {
        AccountModeration moderationEntry = null;
        Logger.getGlobal().info(reportId);
        try {
            moderationEntry = accountModerationService.getModerationById(Integer.parseInt(reportId));
        } catch (IllegalArgumentException exc) {
            return ResponseEntity.badRequest().body("ReportId does not match any account actions");
        }
        assert moderationEntry != null;
        if(LocalDateTime.now().isBefore(moderationEntry.getDateExpires().toLocalDateTime())) {
            return ResponseEntity.badRequest().body("Action cannot be acknowledged before it expires");
        }

        accountModerationService.acknowledgeAccountModeration(Integer.parseInt(reportId), true);

        return new ResponseEntity<>(HttpStatus.ACCEPTED);
    }

     /**
       * Retrieves all radio shows.
      */
    @GetMapping("/shows")
    public ResponseEntity<List<Show>> getAllShows() {
    List<Show> shows = showService.getAllShows();
    return ResponseEntity.ok(shows);
    }

    /**
     * Retrieves all radio shows likes.
     */
    @GetMapping("/shows-likes")
    public ResponseEntity<List<Map<String, Object>>> getAllShowsLikes() {
        List<Map<String, Object>> likes = showLikeService.getAllLikes();
        return ResponseEntity.ok(likes);
    }
    /**
     * Retrieves a specific radio show by its ID.
     */
    @GetMapping("/shows/{showId}")
    public ResponseEntity<Show> getShowById(
            @PathVariable UUID showId) {

        Show show = showService.getShowById(showId);

        if (show == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(show);
    }
    /**
     * Retrieves visible shows ordered by date and time.
     */
    @GetMapping("/shows/schedule")
    public ResponseEntity<List<Show>> getShowSchedule() {
        List<Show> schedule = showService.getShowSchedule();
        return ResponseEntity.ok(schedule);
    }
}
