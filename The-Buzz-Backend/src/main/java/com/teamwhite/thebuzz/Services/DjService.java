

package com.teamwhite.thebuzz.Services;

import com.teamwhite.thebuzz.Repositories.DjRepository;
import com.teamwhite.thebuzz.Repositories.UserRepository;
import com.teamwhite.thebuzz.Repositories.ShowRepository;
import com.teamwhite.thebuzz.model.DJ;

import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.MalformedURLException;
import java.util.UUID;
import java.util.List;
import java.util.ArrayList;
import java.util.Optional;
import java.util.logging.Logger;

/**
 * Service for managing DJ profiles.
 *
 * Supports:
 * - Updating own DJ profile
 * - Viewing all DJ profiles
 * - Viewing a specific DJ profile
 * - Creating any DJ profile
 * - Modifying any DJ profile
 * - Deleting any DJ profile
 */
@Service
public class DjService {

    private final DjRepository djRepository;
    private final UserRepository userRepository;
    private final ShowRepository showRepository;

    // Constructor connects service to repositories
    public DjService(
            DjRepository djRepository,
            UserRepository userRepository,
            ShowRepository showRepository) {

        this.djRepository = djRepository;
        this.userRepository = userRepository;
        this.showRepository = showRepository;
    }

    /**
     * Updates an authenticated DJ's own profile.
     */
    public boolean updateDJProfile(
            UUID djId,
            String djName,
            String genre) {

        if (djId == null) {
            throw new IllegalArgumentException(
                "DJ ID cannot be null"
            );
        }

        validateDJInformation(
            djName, genre
        );

        int updatedRows = djRepository.updateDJProfile(
                djId.toString(),
            djName,
            genre
        );

        return updatedRows == 1;
    }

    /**
     * Retrieves all DJ profiles.
     */
    @Transactional(readOnly = true)
    public List<DJ> getAllDJProfiles() {

        List<DJ> djs = new ArrayList<>();

        djRepository.findAll().forEach(djs::add);

        return djs;
    }

    /**
     * Retrieves a DJ profile by its ID.
     */
    @Transactional(readOnly = true)
    public Optional<DJ> getDJProfileById(UUID djId) {

        if (djId == null) {
            throw new IllegalArgumentException(
                "DJ ID cannot be null"
            );
        }

        return djRepository.findById(djId);
    }

    /**
     * Retrieves a DJ profile by its userId.
     */
    @Transactional(readOnly = true)
    public Optional<DJ> getDJProfileByUserId(UUID userId) {

        if (userId == null) {
            throw new IllegalArgumentException(
                    "DJ ID cannot be null"
            );
        }

        List<Object[]> entries = djRepository.getDjProfileByUserId(userId.toString());

        if(entries.isEmpty()) {
            return Optional.empty();
        }

        Object[] currEntry = entries.get(0);

        DJ newDj = new DJ((String) currEntry[0], (String) currEntry[1],
                (String) currEntry[2], (String) currEntry[3], (String) currEntry[4]);

        return Optional.of(newDj);
    }

    /**
     * Creates a DJ profile for any existing user.
     *
     * Intended for authorized administrators.
     */
    @Transactional
    public DJ createAnyDJProfile(DJ dj) {

        if (dj == null) {
            throw new IllegalArgumentException(
                "DJ information cannot be null"
            );
        }

        if (dj.getUserId() == null) {
            throw new IllegalArgumentException(
                "User ID cannot be null"
            );
        }

        validateDJInformation(
            dj.getDjName(),
            dj.getGenre()
        );

        // Check that the user exists
        if (userRepository.getUserRecordByUserId(
                dj.getUserId().toString()).isEmpty()) {

            throw new IllegalArgumentException(
                "User does not exist"
            );
        }

        // Check whether the user already has a DJ profile
        if (djRepository.existsByUserId(dj.getUserId())) {
            throw new IllegalArgumentException(
                "User already has a DJ profile"
            );
        }

        // Generate a new DJ ID
        dj.setDjId(UUID.randomUUID());

        // Save the DJ profile
        return djRepository.save(dj);
    }

    /**
     * Allows an administrator to modify any DJ profile.
     *
     * The original DJ ID and user ID are preserved.
     */
    @Transactional
    public boolean modifyAnyDJProfile(
            UUID djId,
            DJ updatedDJ) {

        if (djId == null) {
            throw new IllegalArgumentException(
                "DJ ID cannot be null"
            );
        }

        if (updatedDJ == null) {
            throw new IllegalArgumentException(
                "DJ information cannot be null"
            );
        }

        validateDJInformation(
            updatedDJ.getDjName(),
            updatedDJ.getGenre()
        );

        // Find existing DJ
        DJ existingDJ = djRepository.findById(djId)
                .orElse(null);

        if (existingDJ == null) {
            return false;
        }

        // Update only editable fields
        existingDJ.setDjName(updatedDJ.getDjName());
        existingDJ.setGenre(updatedDJ.getGenre());
        existingDJ.setDjPfpLocation(
            updatedDJ.getDjPfpLocation()
        );

        // Save changes
        djRepository.save(existingDJ);

        return true;
    }

    /**
     * Deletes any DJ profile.
     *
     * Prevents deletion when the DJ has existing shows.
     */
    @Transactional
    public boolean deleteAnyDJProfile(UUID djId) {

        if (djId == null) {
            throw new IllegalArgumentException(
                "DJ ID cannot be null"
            );
        }

        // Check whether DJ exists
        if (!djRepository.existsById(djId)) {
            return false;
        }

        // Prevent deletion if DJ has shows
        if (showRepository.existsByDjId(djId)) {
            throw new IllegalStateException(
                "Cannot delete DJ profile because " +
                "the DJ has existing shows"
            );
        }

        // Delete DJ profile
        djRepository.deleteById(djId);

        return true;
    }

    /**
     * Deletes any DJ profile.
     *
     * Prevents deletion when the DJ has existing shows.
     */
    @Transactional
    public boolean deleteDJProfileByUserId(UUID userId) {

        if (userId == null) {
            throw new IllegalArgumentException(
                    "DJ ID cannot be null"
            );
        }

        // Check whether DJ exists
        if (!djRepository.existsByUserId(userId)) {
            return false;
        }
        Optional<DJ> potentialDj = getDJProfileByUserId(userId);

        if(potentialDj.isEmpty()) {
            throw new IllegalStateException(
                    "DJ profile exists but cannot be retrieved"
            );
        }

        // Prevent deletion if DJ has shows
        if (showRepository.existsByDjId(potentialDj.get().getDjId())) {
            throw new IllegalStateException(
                    "Cannot delete DJ profile because " +
                            "the DJ has existing shows"
            );
        }

        // Delete DJ profile
        djRepository.deleteById(potentialDj.get().getDjId());

        return true;
    }

    /**
     * Validates DJ profile information.
     *
     * Shared by create and update methods.
     */
    private void validateDJInformation(
            String djName,
            String genre) {

        // Validate DJ name
        if (djName == null ||
                djName.isBlank() ||
                djName.length() > 255) {

            throw new IllegalArgumentException(
                "DJ name must be between 1 and 255 characters"
            );
        }

        // Validate genre
        if (genre != null && genre.length() > 255) {

            throw new IllegalArgumentException(
                "Genre cannot exceed 255 characters"
            );
        }
    }

    public void modifyDjProfilePicture(String filePath, String fileName, String djId) throws MalformedURLException {
        Optional<Resource> potentialFile = LocalStorage.retrieveFileFromLocalStorage(filePath, fileName);
        if(potentialFile.isEmpty()) {
            throw new RuntimeException("File did not transfer out");
        }

        djRepository.updateUserPfpLocationByUserId(djId, filePath + fileName);
    }
}
