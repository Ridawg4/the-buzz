package com.teamwhite.thebuzz.Services;

import com.teamwhite.thebuzz.Repositories.CommentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class CommentService {

    private final CommentRepository commentRepository;

    public CommentService(CommentRepository commentRepository) {
        this.commentRepository = commentRepository;
    }

    // @TODO THIS DOESN'T ACTUALLY WORK | MYSQL DOES NOT AUTO_INCREMENT PRIMARY KEY BY DEFAULT
    public void createComment(
            String userId,
            String postId,
            Integer replyId,
            String commentContent,
            String contentType) {

        if (commentContent == null
                || commentContent.isBlank()
                || commentContent.length() > 1000) {
            throw new IllegalArgumentException(
                "Comment must contain 1 to 1000 characters"
            );
        }

        int rowsInserted = commentRepository.createComment(
            userId,
            postId,
            replyId,
            commentContent,
                contentType
        );

        if (rowsInserted != 1) {
            throw new IllegalStateException("Comment was not created");
        }
    }

    // Checking greater than zero will return true, even if we delete every row in the table,
    // which would not be intended behavior. It is unlikely to be an issue, but something
    // to consider
    public boolean deleteComment(int commentId) {
        return commentRepository.deleteCommentById(
            commentId
        ) > 0;
    }

    // Get all comments
    public List<Map<String, Object>> getAllComments() {
        return commentRepository.getAllComments();
    }

    // Get comments by post ID
    public List<Map<String, Object>> getCommentsByPostIdAndContentType(UUID postId, String contentType) {
        return commentRepository.getCommentsByPostIdAndContentType(postId.toString(), contentType);
    }

    // Get comments by user ID
    public List<Map<String, Object>> getCommentsByUserId(String userId) {
        return commentRepository.getCommentsByUserId(userId);
    }

    // Get comments by comment ID
    public Map<String, Object> getCommentByCommentId(int commentId) {
        List<Map<String, Object>> results = commentRepository.getCommentByCommentId(commentId);

        if(results.isEmpty()) {
            return null;
        }

        return results.get(0);
    }
}
