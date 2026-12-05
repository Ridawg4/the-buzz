package com.teamwhite.thebuzz.Services;

import com.teamwhite.thebuzz.Repositories.EpisodeRepository;
import com.teamwhite.thebuzz.Resources.ResourcePaths;
import com.teamwhite.thebuzz.model.Episode;
import jakarta.json.JsonObject;
import org.springframework.cglib.core.Local;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class EpisodeService {
    private final EpisodeRepository repository;

    public EpisodeService(EpisodeRepository repository) {
        this.repository = repository;
    }

    public Episode getEpisodeByShowId(String showId) {
        List<Object[]> results = repository.getEpisodeByShowId(showId);

        if(results.isEmpty()) {
            return null;
        }

        if(results.size() > 1) {
            throw new RuntimeException("Show has more than one episode, which is not currently allowed");
        }

        Object[] currObj = results.get(0);

        Episode episode;
        if((String) currObj[3] == null) {
            episode = new Episode((String) currObj[0], (String) currObj[1], (String) currObj[2]);
        } else {
            episode = new Episode((String) currObj[0], (String) currObj[1], (String) currObj[2],
                    (String) currObj[3]);
        }

        return episode;
    }

    public void modifyEpisodeDetailsByEpisodeId(String episodeId, JsonObject episodeDetails) {
        repository.updateEpisodeDetailsByEpisodeId(episodeId, episodeDetails.toString());
    }

    public void deleteEpisode(UUID showId) {
        boolean deleteFoldersInsideEpisode = LocalStorage.removeFilesFromLocalStorage(ResourcePaths.EPISODES_DIRECTORY + showId.toString());
        boolean deleteFolderEpisode = LocalStorage.removeFileFromLocalStorage(ResourcePaths.EPISODES_DIRECTORY + showId.toString());

        repository.deleteEpisodeByShowId(showId.toString());
    }

    public boolean deleteEpisodeAudio(String showId) {
        return LocalStorage.removeFilesFromLocalStorage(ResourcePaths.EPISODES_DIRECTORY + showId + ResourcePaths.SEPARATOR + "Segments" + ResourcePaths.SEPARATOR);

    }

    public void createEpisode(UUID showId) {
        String path = LocalStorage.createFolderInEpisodeDirectory(showId.toString());
        LocalStorage.createFolderInDirectory(path + ResourcePaths.SEPARATOR, "Segments");

        repository.createEpisode(UUID.randomUUID().toString(), showId.toString(), path, JsonObject.EMPTY_JSON_OBJECT.toString());
    }
}
