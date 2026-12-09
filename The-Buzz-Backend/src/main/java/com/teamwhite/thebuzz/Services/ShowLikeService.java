package com.teamwhite.thebuzz.Services;

import com.teamwhite.thebuzz.Repositories.ShowLikeRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ShowLikeService {

    private final ShowLikeRepository showLikeRepository;

    public ShowLikeService(ShowLikeRepository showLikeRepository) {
        this.showLikeRepository = showLikeRepository;
    }

    public boolean deleteAllLikesForShow(String showId) {
        return (showLikeRepository.deleteLikesByShowId(showId) != 0);
    }

    public boolean toggleLike(String userId, String showId, boolean like) {
        UUID.fromString(userId);
        UUID.fromString(showId);

        if(like) {
            List<Map<String, Object>> likeResults = showLikeRepository.getLikesByShowAndUserIds(showId, userId);

            if(!likeResults.isEmpty()) {
                return true;
            }

            int rowsInserted = showLikeRepository.likeShow(userId, showId);

            if (rowsInserted != 1) {
                throw new IllegalStateException("Show was not liked");
            }
        } else {
            return showLikeRepository.unlikeShow(userId, showId) > 0;
        }
        return true;
    }

    public boolean unlikeShow(String userId, String showId) {
        UUID.fromString(userId);
        UUID.fromString(showId);

        return showLikeRepository.unlikeShow(userId, showId) > 0;
    }

    public record Like (
            String userId,
            String showId
    ) {}

    public List<Map<String, Object>> getAllLikes() {
        List<Map<String, Object>> likeResults = showLikeRepository.getAllLikes();

        List<Like> likesList = new ArrayList<>();

        for(Map<String, Object> likeResultEntry : likeResults) {
            likesList.add(new Like((String) likeResultEntry.get("user_id"), (String) likeResultEntry.get("show_id")));
        }

        return likeResults;
    }
}
