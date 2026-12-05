package com.teamwhite.thebuzz.Repositories;

import com.teamwhite.thebuzz.model.Episode;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;

import java.util.List;
import java.util.UUID;

public interface EpisodeRepository extends CrudRepository<Episode, UUID> {
    @Query(value="SELECT BIN_TO_UUID(episode_id), BIN_TO_UUID(show_id), show_audio_folder_path, episode_details FROM episodes WHERE show_id = UUID_TO_BIN(?1)", nativeQuery=true)
    public List<Object[]> getEpisodeByShowId(String showId);

    @Query(value="SELECT BIN_TO_UUID(episode_id), BIN_TO_UUID(show_id), show_audio_folder_path, episode_details FROM episodes WHERE episode_id = UUID_TO_BIN(?1)", nativeQuery=true)
    public List<Object[]> getEpisodeByEpisodeId(String episodeId);

    @Transactional
    @Modifying
    @Query(value="INSERT INTO episodes VALUES (UUID_TO_BIN(?1), UUID_TO_BIN(?2), ?3, ?4)", nativeQuery=true)
    public void createEpisode(String episodeId, String showId, String showAudioFolderPath, String episodeDetailsJsonString);

    @Transactional
    @Modifying
    @Query(value="UPDATE episodes SET episode_details = ?2 WHERE episode_id = UUID_TO_BIN(?1)", nativeQuery=true)
    public void updateEpisodeDetailsByEpisodeId(String episodeId, String episodeDetailsJsonString);

    @Transactional
    @Modifying
    @Query(value="DELETE FROM episodes WHERE show_id = UUID_TO_BIN(?1)", nativeQuery=true)
    public void deleteEpisodeByShowId(String showId);
}
