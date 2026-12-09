package com.teamwhite.thebuzz.Repositories;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class ShowLikeRepository {

    private final JdbcTemplate jdbcTemplate;

    public ShowLikeRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public int likeShow(String userId, String showId) {
        String sql = """
            INSERT INTO development.show_likes
                (user_id, show_id, created_at)
            VALUES
                (UUID_TO_BIN(?), UUID_TO_BIN(?), CURRENT_TIMESTAMP)
            """;

        return jdbcTemplate.update(sql, userId, showId);
    }

    public int unlikeShow(String userId, String showId) {
        String sql = """
            DELETE FROM development.show_likes
            WHERE user_id = UUID_TO_BIN(?)
              AND show_id = UUID_TO_BIN(?)
            """;

        return jdbcTemplate.update(sql, userId, showId);
    }

    public List<Map<String, Object>> getAllLikes() {
        String sql = """
            SELECT BIN_TO_UUID(user_id) AS userId, BIN_TO_UUID(show_id) AS showId FROM show_likes
            """;

        return jdbcTemplate.queryForList(sql);
    }

    public List<Map<String, Object>> getLikesByShowAndUserIds(String showId, String userId) {
        String sql = """
            SELECT BIN_TO_UUID(user_id) AS userId, BIN_TO_UUID(show_id) AS showId FROM show_likes
            WHERE show_id = UUID_TO_BIN(?) AND user_id = UUID_TO_BIN(?)
            """;

        return jdbcTemplate.queryForList(sql, showId, userId);
    }

    public int deleteLikesByShowId(String showId) {
        String sql = """
            DELETE FROM show_likes
            WHERE show_id = UUID_TO_BIN(?)
            """;

        return jdbcTemplate.update(sql, showId);
    }
}
