

package com.teamwhite.thebuzz.Controllers.API.V1;

import com.teamwhite.thebuzz.Exceptions.InvalidAuthenticationPrincipalException;
import com.teamwhite.thebuzz.Exceptions.NoUserFoundException;
import com.teamwhite.thebuzz.Resources.ResourcePaths;
import com.teamwhite.thebuzz.Services.DjService;
import com.teamwhite.thebuzz.Records.UpdateDJProfileRequest;
import com.teamwhite.thebuzz.Services.LocalStorage;
import com.teamwhite.thebuzz.model.BuzzUser;
import com.teamwhite.thebuzz.model.DJ;
import com.teamwhite.thebuzz.model.SessionPermissions;
import com.teamwhite.thebuzz.Resources.PermissionValues;

import jakarta.json.Json;
import jakarta.json.JsonArray;
import jakarta.json.JsonArrayBuilder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;
import java.util.List;
import java.util.Optional;
import java.util.logging.Logger;

/**
 * Controller for viewing and managing DJ profiles.
 *
 * Includes regular DJ and administrator operations.
 */
@RestController
@RequestMapping("/api/v1/dj")
public class DjController {

    private final DjService djService;

    // Constructor connects controller to service
    public DjController(DjService djService) {
        this.djService = djService;
    }

    /**
     * Test endpoint.
     */
    @GetMapping("/test")
    public String testDJEndpoint() {
        return "DJ controller is working!";
    }

    /**
     * Checks whether a user has an explicitly
     * allowed permission.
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
     * Retrieves all DJ profiles.
     * Returns only public information.
     */
    @GetMapping
    public ResponseEntity<List<DJProfileResponse>> getAllDJProfiles() {

        List<DJProfileResponse> djs =
                djService.getAllDJProfiles()
                        .stream()
                        .map(this::toPublicProfile)
                        .toList();

        return ResponseEntity.ok(djs);
    }

    /**
     * Retrieves a specific DJ profile by ID.
     */
    @GetMapping("/{djId}")
    public ResponseEntity<DJProfileResponse> getDJProfile(
            @PathVariable UUID djId) {

        Optional<DJ> dj = djService.getDJProfileById(djId);

        return dj
                .map(this::toPublicProfile)
                .map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.notFound().build());
    }

    /**
     * Retrieves a specific DJ profile by ID.
     */
    @GetMapping("/get-user-dj")
    public ResponseEntity<DJProfileResponse> getDJProfileByUserId(
            @RequestParam UUID userId) {

        Optional<DJ> dj = djService.getDJProfileByUserId(userId);

        if(dj.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        return dj
                .map(this::toPublicProfile)
                .map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.notFound().build());
    }

    /**
     * Converts a DJ entity into a public response.
     * Excludes the linked user ID.
     */
    private DJProfileResponse toPublicProfile(DJ dj) {

        return new DJProfileResponse(
                dj.getDjId(),
                dj.getDjName(),
                dj.getGenre(),
                dj.getDjPfpLocation(),
                null
        );
    }

    /**
     * Public DJ profile response.
     */
    public record DJProfileResponse(
            UUID djId,
            String djName,
            String genre,
            String djPfpLocation,
            String[] showName
    ) {}

    @GetMapping("/all-dj-users-that-can-have-shows")
    public ResponseEntity<String> getAllDjsThatCanOwnMoreShows(Authentication authentication) {
        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_CREATE_ANY_SHOW_LISTING"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to create show listings for others.");
        }

        JsonArrayBuilder arrayBuilder = Json.createArrayBuilder();

        for(DJ dj : djService.getAllDJProfiles()) {
            arrayBuilder.add(dj.asJsonObject().toString());
        }

        return new ResponseEntity<>(arrayBuilder.build().toString(), HttpStatus.OK);


    }

    /**
     * Allows an authenticated DJ to modify
     * their own profile.
     */
    @PostMapping("/edit-dj-profile")
    public ResponseEntity<String> updateProfile(
            Authentication authentication,
            @RequestParam String djName,
            @RequestParam String genre,
            @RequestParam String djId) {

        UpdateDJProfileRequest request = new UpdateDJProfileRequest(djName, genre);

        // Check authentication
        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        // Check permission
        if (!PermissionValues.IF_OWNER.equals(user.getPermissions().getPermission("CAN_MODIFY_DJ_PROFILE"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to edit a DJ profile.");
        }

        Optional<DJ> potentialDjProfile = djService.getDJProfileByUserId(UUID.fromString(user.getUserId()));

        if(potentialDjProfile.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body("You do not have a DJ profile");
        }

        DJ djProfile = potentialDjProfile.get();


        if(!djId.equals(djProfile.getDjId())) {
            if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_MODIFY_ANY_DJ_PROFILE"))) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body("You do not have permission to edit a DJ profile.");
            }
        }

        try {

            boolean updated = djService.updateDJProfile(
                    UUID.fromString(djId),
                    request.djName(),
                    request.genre()
            );

            if (!updated) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("DJ profile not found.");
            }

            return ResponseEntity.ok(
                    "DJ profile updated successfully!");

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    /**
     * ADMIN: Creates a DJ profile for any user.
     */
    @PostMapping("/create-dj-profile")
    public ResponseEntity<String> createAnyDJProfile(
            Authentication authentication,
            @RequestParam String djName, @RequestParam String genre,
            @RequestParam(required = false) String userId) {

        // Check authentication
        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        if(userId != null && !userId.isEmpty()) {
            if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_CREATE_ANY_DJ_PROFILE"))) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body("You do not have permission to create DJ profiles for others.");
            }

            try {
                DJ newDj = new DJ(UUID.fromString(userId), djName, genre);
                DJ created = djService.createAnyDJProfile(newDj);

                return ResponseEntity
                        .status(HttpStatus.CREATED)
                        .body("DJ profile created: " + created.getDjId());

            } catch (IllegalArgumentException exception) {
                return ResponseEntity
                        .badRequest()
                        .body(exception.getMessage());
            }
        }

        // Check administrator permission
        if (!PermissionValues.IF_NOT_EXCEEDED_LIMIT.equals(user.getPermissions().getPermission("CAN_CREATE_DJ_PROFILE"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to create DJ profiles.");
        }


        try {
            DJ newDj = new DJ(UUID.fromString(user.getUserId()), djName, genre);
            DJ created = djService.createAnyDJProfile(newDj);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body("DJ profile created: " + created.getDjId());

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    /**
     * ADMIN: Modifies any existing DJ profile.
     */
    @PutMapping("/admin/{djId}")
    public ResponseEntity<String> modifyAnyDJProfile(
            Authentication authentication,
            @PathVariable UUID djId,
            @RequestBody DJ updatedDJ) {

        // Check authentication
        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        // Check administrator permission
        if (!hasPermission(user, "CAN_MODIFY_ANY_DJ_PROFILE")) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to modify DJ profiles.");
        }

        try {
            boolean updated = djService.modifyAnyDJProfile(
                    djId,
                    updatedDJ
            );

            if (!updated) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("DJ profile not found.");
            }

            return ResponseEntity.ok(
                    "DJ profile updated successfully!");

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @PostMapping("/modify-profile-picture")
    @PreAuthorize("hasAnyAuthority('CAN_MODIFY_DJ_PROFILE', 'CAN_MODIFY_ANY_DJ_PROFILE')")
    public ResponseEntity<String> modifyProfilePicture(@RequestParam("file") MultipartFile file,
                                                       @RequestParam() String djId,
                                                       Authentication userAuth) {
        BuzzUser user = null;
        try {
            // Checks if the authentication contains a version of our user
            if(userAuth.getPrincipal() instanceof BuzzUser) {
                user = (BuzzUser) userAuth.getPrincipal();
            }

            // If the user is null, the user is not authenticated properly and therefore has a bad request
            if(user == null) {
                throw new InvalidAuthenticationPrincipalException("Principal was not BuzzUser object");
            }
        } catch (InvalidAuthenticationPrincipalException exc) {
            return ResponseEntity.badRequest().build();
        }
        // If the user doesn't have the correct permissions, they are unauthorized
        assert user != null;
        if(!PermissionValues.IF_OWNER.equals(user.getPermissions().getPermission("CAN_MODIFY_DJ_PROFILE"))) {
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        }

        Optional<DJ> potentialDj = djService.getDJProfileByUserId(UUID.fromString(user.getUserId()));

        if(potentialDj.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        DJ receivedDj = potentialDj.get();

        if(!receivedDj.getDjId().equals(UUID.fromString(djId))) {
            if(!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_MODIFY_ANY_DJ_PROFILE"))) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
        }

            String fileType = file.getContentType();
            fileType = fileType.substring(fileType.indexOf("/") + 1);

            if(!fileType.equals("jpg") && !fileType.equals("png") && !fileType.equals("jpeg") && !fileType.equals("webm")) {
                return new ResponseEntity<>("File provided is not a valid file type: Accepted types .jpg, .png, .jpeg, .webm",
                        HttpStatus.BAD_REQUEST);
            }

            String fileName = receivedDj.getDjId() + "." + fileType;
            try {
                LocalStorage.removeFileFromLocalStorage(receivedDj.getDjPfpLocation());

                LocalStorage.moveFileToLocalStorage(file, ResourcePaths.DJ_PICTURE_DIRECTORY, fileName);
            } catch (Exception e) {
                return new ResponseEntity<>("Request Failed: Server was unable to save profile picture to storage", HttpStatus.INTERNAL_SERVER_ERROR);
            }


            // Modifies the dj in the database
            try {
                djService.modifyDjProfilePicture(ResourcePaths.DJ_PICTURE_DIRECTORY, fileName, djId);
            } catch (Exception e) {
                return new ResponseEntity<>("Request Failed: Server was unable to persist profile picture change", HttpStatus.INTERNAL_SERVER_ERROR);
            }

            return new ResponseEntity<>(HttpStatus.CREATED);
    }

    /**
     * ADMIN: Deletes any existing DJ profile.
     */
    @PostMapping("/delete-dj-profile")
    @PreAuthorize("hasAnyAuthority('CAN_DELETE_DJ_PROFILE', 'CAN_DELETE_ANY_DJ_PROFILE')")
    public ResponseEntity<String> deleteAnyDJProfile(
            @RequestParam(required = false) String djId,
            Authentication authentication) {

        // Check authentication
        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof BuzzUser)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("You must be logged in.");
        }

        BuzzUser user = (BuzzUser) authentication.getPrincipal();

        if(djId != null && !djId.isEmpty()) {
            if (!PermissionValues.ALLOWED.equals(user.getPermissions().getPermission("CAN_DELETE_ANY_DJ_PROFILE"))) {
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body("You are not authorized to delete any DJ profiles that aren't your own");
            }

            try {

                boolean deleted = djService.deleteAnyDJProfile(UUID.fromString(djId));

                if (!deleted) {
                    return ResponseEntity
                            .status(HttpStatus.NOT_FOUND)
                            .body("DJ profile not found.");
                }

                return ResponseEntity.ok(
                        "DJ profile deleted successfully!");

            } catch (IllegalArgumentException exception) {
                return ResponseEntity
                        .badRequest()
                        .body(exception.getMessage());

            } catch (IllegalStateException exception) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body(exception.getMessage());
            }
        }

        // Check administrator permission
        if (!PermissionValues.IF_OWNER.equals(user.getPermissions().getPermission("CAN_DELETE_DJ_PROFILE"))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to delete DJ profiles.");
        }

        try {

            boolean deleted = djService.deleteDJProfileByUserId(UUID.fromString(user.getUserId()));

            if (!deleted) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body("DJ profile not found.");
            }

            return ResponseEntity.ok(
                    "DJ profile deleted successfully!");

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());

        } catch (IllegalStateException exception) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(exception.getMessage());
        }
    }

}
