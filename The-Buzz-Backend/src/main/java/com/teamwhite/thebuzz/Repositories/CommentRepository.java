package com.teamwhite.thebuzz.Repositories;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class CommentRepository {

    private final JdbcTemplate jdbcTemplate;

    public CommentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public int createComment(
            String userId,
            int postId,
            Integer replyId,
            String commentContent) {

        String sql = """
            INSERT INTO development.comments
                (user_id, post_id, reply_id, comment_content,
                 last_updated, created_at)
            VALUES
                (UUID_TO_BIN(?), ?, ?, ?, NULL, CURRENT_TIMESTAMP)
            """;

        return jdbcTemplate.update(
            sql,
            userId,
            postId,
            replyId,
            commentContent
        );
    }

    public int deleteCommentByIdAndUserId(int commentId, String userId) {

        String sql = """
            DELETE FROM development.comments
            WHERE comment_id = ?
              AND user_id = UUID_TO_BIN(?)
            """;

        return jdbcTemplate.update(sql, commentId, userId);
    }

    // Get all comments
    public List<Map<String, Object>> getAllComments() {
        String sql = """
            SELECT *
            FROM development.comments
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // Get comments by post ID
    public List<Map<String, Object>> getCommentsByPostId(int postId) {
        String sql = """
            SELECT *
            FROM development.comments
            WHERE post_id = ?
            """;

        return jdbcTemplate.queryForList(sql, postId);
    }

    // Get comments by user ID
    public List<Map<String, Object>> getCommentsByUserId(String userId) {
        String sql = """
            SELECT *
            FROM development.comments
            WHERE user_id = ?
            """;

        byte[] binaryUserId = java.util.Base64.getDecoder().decode(userId);

        return jdbcTemplate.queryForList(sql, binaryUserId);
    }
}
