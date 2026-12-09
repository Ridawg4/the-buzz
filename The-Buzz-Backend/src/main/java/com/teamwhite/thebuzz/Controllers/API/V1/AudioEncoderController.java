/**
 * Audio Encoder Endpoint
 */

package com.teamwhite.thebuzz.Controllers.API.V1;

import com.teamwhite.thebuzz.Records.ContentTypes;
import com.teamwhite.thebuzz.Resources.PermissionValues;
import com.teamwhite.thebuzz.Resources.ResourcePaths;
import com.teamwhite.thebuzz.Services.*;
import com.teamwhite.thebuzz.model.BuzzUser;
import com.teamwhite.thebuzz.model.DJ;
import org.springframework.boot.actuate.web.exchanges.HttpExchange;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PostAuthorize;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.net.MalformedURLException;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/v1/audio")
public class AudioEncoderController {
    private static String[] lastThreeLiveSegmentFiles =  {"", "", ""};
    private static final FFMpegController ffMpegController = new FFMpegController();
    private final ShowService showService;
    private final DjService djService;

    public AudioEncoderController(ShowService showService, DjService djService) {
        this.showService = showService;
        this.djService = djService;
    }


    @PostMapping("/upload-live-segments")
    @PreAuthorize("hasAnyAuthority('CAN_UPLOAD_LIVE_STREAM_SEGMENTS')")
    public ResponseEntity<String> uploadLiveAudio
            (@RequestParam("file") MultipartFile file) throws IOException {
        // Adds the newly created file into the queue to create the playlist with
        String createdFileName;

        if(file.getBytes().length == 0) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        String fileType = file.getContentType();
        fileType = fileType.substring(fileType.indexOf("/") + 1);

        if(!fileType.equals("mpeg")) {
            return new ResponseEntity<>("File provided is not a valid file type: Accepted types .mp3",
                    HttpStatus.BAD_REQUEST);
        }

        createdFileName = LocalStorage.addToAudioStorage(file, file.getOriginalFilename(), ResourcePaths.LIVE_DIRECTORY);

        final String fileName = createdFileName;
        /* For long-running tasks, it is necessary to create a new Thread to run the tasks
           Otherwise, further code will not be sent until the tasks are completed,
           which can cause users to believe something is broken

           Creating a new Thread solves this problem, as it allows the current thread to
           finish execution and the new Thread will run the tasks separately as called.

           Be careful when using this technique for requests that have received data,
           make sure that data is saved elsewhere first, or else when the request finishes,
           the data will be removed */
        Executors.defaultThreadFactory().newThread(new Runnable() {
            @Override
            public void run() {
                try {
                    // Processing live stream audio clips is separate than prerecorded audio clips
                        /* Preserves the last three files generated to allow
                     new listeners to get those files and for current listeners to know
                     where to start */
                        lastThreeLiveSegmentFiles =
                                AudioProcessingService.processLiveAudioFiles(ffMpegController,
                                        fileName, lastThreeLiveSegmentFiles);
                } catch (IOException e) {
                    // In the case the thread encounters an error
                    throw new RuntimeException(e.getMessage());
                }
            }
        }).start(); // Starts this thread

        return new ResponseEntity<>(HttpStatus.ACCEPTED);
    }

    @PostMapping("/upload-show-audio")
    @PreAuthorize("hasAnyAuthority('CAN_UPLOAD_ANY_PRERECORDED_SHOW_AUDIO', 'CAN_UPLOAD_PRERECORDED_SHOW_AUDIO')")
    public ResponseEntity<String> uploadPrerecordedAudio
            (@RequestParam("file") MultipartFile file,
             @RequestParam String showId,
             Authentication auth) throws IOException {
        // Adds the newly created file into the queue to create the playlist with
        String createdFileName;

        if(file.getBytes().length == 0) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        String fileType = file.getContentType();
        fileType = fileType.substring(fileType.indexOf("/") + 1);

        Logger.getGlobal().info(fileType);

        if(!fileType.equals("mpeg")) {
            return new ResponseEntity<>("File provided is not a valid file type: Accepted types .mp3",
                    HttpStatus.BAD_REQUEST);
        }

        BuzzUser requestingUser = null;
        if(auth.getPrincipal() instanceof BuzzUser) {
            requestingUser = (BuzzUser) auth.getPrincipal();
        }

        if(requestingUser == null) {
            return ResponseEntity.status(403).build();
        }


        if(!PermissionValues.IF_OWNER.equals(requestingUser.getPermissions().getPermission("CAN_UPLOAD_PRERECORDED_SHOW_AUDIO"))) {
            if(PermissionValues.ALLOWED.equals(requestingUser.getPermissions().getPermission("CAN_UPLOAD_ANY_PRERECORDED_SHOW_AUDIO"))) {
                createdFileName = LocalStorage.addToAudioStorage(file, file.getOriginalFilename(), ResourcePaths.TEMP_DIRECTORY, showId);

                final String fileName = createdFileName;
        /* For long-running tasks, it is necessary to create a new Thread to run the tasks
           Otherwise, further code will not be sent until the tasks are completed,
           which can cause users to believe something is broken

           Creating a new Thread solves this problem, as it allows the current thread to
           finish execution and the new Thread will run the tasks separately as called.

           Be careful when using this technique for requests that have received data,
           make sure that data is saved elsewhere first, or else when the request finishes,
           the data will be removed */
                Executors.defaultThreadFactory().newThread(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            // Processing live stream audio clips is separate than prerecorded audio clips
                            // Doesn't need to preserve any files upon processing
                            AudioProcessingService.processPrerecordedAudioFiles(ffMpegController,
                                    showId, fileName);
                        } catch (IOException e) {
                            // In the case the thread encounters an error
                            throw new RuntimeException(e.getMessage());
                        }
                    }
                }).start(); // Starts this thread

                showService.modifyShowAudioStatus(UUID.fromString(showId), true);

                return new ResponseEntity<>(HttpStatus.ACCEPTED);
            }

            return ResponseEntity.status(403).body("You are not authorized to upload show audio");
        }

        Optional<DJ> potentialDj = djService.getDJProfileByUserId(UUID.fromString(requestingUser.getUserId()));

        if(potentialDj.isEmpty()) {
            return ResponseEntity.status(404).body("Server does not have DJ to verify request");
        }

        if(!showService.getShowById(UUID.fromString(showId)).getDjId().equals(potentialDj.get().getDjId())) {
            if(PermissionValues.ALLOWED.equals(requestingUser.getPermissions().getPermission("CAN_UPLOAD_ANY_PRERECORDED_SHOW_AUDIO"))) {
                createdFileName = LocalStorage.addToAudioStorage(file, file.getOriginalFilename(), ResourcePaths.TEMP_DIRECTORY, showId);

                final String fileName = createdFileName;
        /* For long-running tasks, it is necessary to create a new Thread to run the tasks
           Otherwise, further code will not be sent until the tasks are completed,
           which can cause users to believe something is broken

           Creating a new Thread solves this problem, as it allows the current thread to
           finish execution and the new Thread will run the tasks separately as called.

           Be careful when using this technique for requests that have received data,
           make sure that data is saved elsewhere first, or else when the request finishes,
           the data will be removed */
                Executors.defaultThreadFactory().newThread(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            // Processing live stream audio clips is separate than prerecorded audio clips
                            // Doesn't need to preserve any files upon processing
                            AudioProcessingService.processPrerecordedAudioFiles(ffMpegController,
                                    showId, fileName);
                        } catch (IOException e) {
                            // In the case the thread encounters an error
                            throw new RuntimeException(e.getMessage());
                        }
                    }
                }).start(); // Starts this thread

                showService.modifyShowAudioStatus(UUID.fromString(showId), true);

                return new ResponseEntity<>(HttpStatus.ACCEPTED);
            }

            return ResponseEntity.status(403).body("You You do not own this show");
        }

        createdFileName = LocalStorage.addToAudioStorage(file, file.getOriginalFilename(), ResourcePaths.TEMP_DIRECTORY, showId);

        final String fileName = createdFileName;
        /* For long-running tasks, it is necessary to create a new Thread to run the tasks
           Otherwise, further code will not be sent until the tasks are completed,
           which can cause users to believe something is broken

           Creating a new Thread solves this problem, as it allows the current thread to
           finish execution and the new Thread will run the tasks separately as called.

           Be careful when using this technique for requests that have received data,
           make sure that data is saved elsewhere first, or else when the request finishes,
           the data will be removed */
        Executors.defaultThreadFactory().newThread(new Runnable() {
            @Override
            public void run() {
                try {
                    // Processing live stream audio clips is separate than prerecorded audio clips
                    // Doesn't need to preserve any files upon processing
                    AudioProcessingService.processPrerecordedAudioFiles(ffMpegController,
                                showId, fileName);
                } catch (IOException e) {
                    // In the case the thread encounters an error
                    throw new RuntimeException(e.getMessage());
                }
            }
        }).start(); // Starts this thread

        showService.modifyShowAudioStatus(UUID.fromString(showId), true);

        return new ResponseEntity<>(HttpStatus.ACCEPTED);
    }

}
