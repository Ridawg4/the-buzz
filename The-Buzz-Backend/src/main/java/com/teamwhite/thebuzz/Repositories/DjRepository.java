package com.teamwhite.thebuzz.Repositories;

import com.teamwhite.thebuzz.model.DJ;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for handling DJ database operations.
 */
@Repository
public interface DjRepository extends CrudRepository<DJ, UUID> {

    /**
     * Updates a DJ's profile information.
     *
     * @param userId      ID of the DJ's user account
     * @param djName      New DJ name
     * @param genre       New music genre
     * @return Number of rows updated
     */
    @Modifying
    @Transactional
    @Query(
            value = "UPDATE development.djs " +
                    "SET dj_name = ?2, " +
                    "genre = ?3 " +
                    "WHERE dj_id = UUID_TO_BIN(?1)",
            nativeQuery = true
    )
    int updateDJProfile(
            String djId,
            String djName,
            String genre
    );

    /**
     * Checks whether a user already has a DJ profile.
     *
     * @param userId ID of the user
     * @return true if the user has a DJ profile
     */
    boolean existsByUserId(UUID userId);

    @Query(value = "SELECT BIN_TO_UUID(dj_id) as dj_id, BIN_TO_UUID(user_id) as user_id, dj_name, genre, dj_pfp_location FROM djs WHERE user_id = UUID_TO_BIN(?1)", nativeQuery = true)
    public List<Object[]> getDjProfileByUserId(String userId);

    @Modifying
    @Transactional
    @Query(value="UPDATE djs SET dj_pfp_location = ?2 WHERE dj_id = UUID_TO_BIN(?1)", nativeQuery = true)
    void updateUserPfpLocationByUserId(String djId, String djPfpLocation);
}