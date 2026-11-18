

package com.teamwhite.thebuzz.Controllers.API.V1;

import com.teamwhite.thebuzz.Services.DjService;
import com.teamwhite.thebuzz.Records.UpdateDJProfileRequest;
import com.teamwhite.thebuzz.model.BuzzUser;
import com.teamwhite.thebuzz.model.DJ;
import com.teamwhite.thebuzz.model.SessionPermissions;
import com.teamwhite.thebuzz.Resources.PermissionValues;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;
import java.util.List;
import java.util.Optional;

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
     * Converts a DJ entity into a public response.
     * Excludes the linked user ID.
     */
    private DJProfileResponse toPublicProfile(DJ dj) {

        return new DJProfileResponse(
                dj.getDjId(),
                dj.getDjName(),
                dj.getGenre(),
                dj.getDjPfpLocation()
        );
    }

    /**
     * Public DJ profile response.
     */
    public record DJProfileResponse(
            UUID djId,
            String djName,
            String genre,
            String djPfpLocation
    ) {}

    /**
     * Allows an authenticated DJ to modify
     * their own profile.
     */
    @PutMapping("/profile")
    public ResponseEntity<String> updateProfile(
            Authentication authentication,
            @RequestBody UpdateDJProfileRequest request) {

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
        if (!hasPermission(user, "CAN_MODIFY_DJ_PROFILE")) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to edit a DJ profile.");
        }

        try {
            UUID userId = UUID.fromString(user.getUserId());

            boolean updated = djService.updateDJProfile(
                    userId,
                    request.djName(),
                    request.genre(),
                    request.djPfpLocation()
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
    @PostMapping("/admin")
    public ResponseEntity<String> createAnyDJProfile(
            Authentication authentication,
            @RequestBody DJ dj) {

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
        if (!hasPermission(user, "CAN_CREATE_ANY_DJ_PROFILE")) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to create DJ profiles.");
        }

        try {
            DJ created = djService.createAnyDJProfile(dj);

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

    /**
     * ADMIN: Deletes any existing DJ profile.
     */
    @DeleteMapping("/admin/{djId}")
    public ResponseEntity<String> deleteAnyDJProfile(
            Authentication authentication,
            @PathVariable UUID djId) {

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
        if (!hasPermission(user, "CAN_DELETE_ANY_DJ_PROFILE")) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("You do not have permission to delete DJ profiles.");
        }

        try {
            boolean deleted = djService.deleteAnyDJProfile(djId);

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
