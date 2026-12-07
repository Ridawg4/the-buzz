
package com.teamwhite.thebuzz.Repositories;

import com.teamwhite.thebuzz.model.Show;

import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ShowRepository extends CrudRepository<Show, UUID> {

    /**
     * Checks whether a DJ has any existing shows.
     */
    boolean existsByDjId(UUID djId);

    @Query(value="SELECT BIN_TO_UUID(show_id), title, description, BIN_TO_UUID(dj_id), start_time, end_time, show_date, is_visible, has_episode_audio FROM shows WHERE dj_id = UUID_TO_BIN(?1)", nativeQuery = true)
    public List<Object[]> getShowByDjId(String djId);

    @Transactional
    @Modifying
    @Query(value="UPDATE shows SET has_episode_audio = ?2 WHERE show_id = UUID_TO_BIN(?1)", nativeQuery = true)
    public void updateHasEpisodeAudioByShowId(String showId, boolean has_audio);


}
