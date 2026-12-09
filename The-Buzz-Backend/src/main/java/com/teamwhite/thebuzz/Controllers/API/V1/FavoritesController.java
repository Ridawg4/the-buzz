package com.teamwhite.thebuzz.Controllers.API.V1;

import com.teamwhite.thebuzz.Services.FavoritesService;
import com.teamwhite.thebuzz.model.BuzzUser;

import jakarta.json.JsonArray;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/favorites")
public class FavoritesController {

    private final FavoritesService favoritesService;

    public FavoritesController(FavoritesService favoritesService) {
        this.favoritesService = favoritesService;
    }

    // Gets the logged-in user's favorites
    @GetMapping("/get-favorites")
    public ResponseEntity<JsonArray> getFavorites(
            Authentication userAuth) {

        if (userAuth == null
                || !(userAuth.getPrincipal() instanceof BuzzUser user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        JsonArray favorites = favoritesService.getFavorites(
                user.getUserId()
        );

        return ResponseEntity.ok(favorites);
    }

    // Adds a show to the logged-in user's favorites
    @PostMapping("/add-favorite")
    public ResponseEntity<Void> addFavorite(
            @RequestParam("show_id") String showId,
            Authentication userAuth) {

        if (userAuth == null
                || !(userAuth.getPrincipal() instanceof BuzzUser user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (showId == null || showId.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        boolean added = favoritesService.addFavorite(
                user.getUserId(),
                showId
        );

        if (!added) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // Removes a show from the logged-in user's favorites
    @DeleteMapping("/remove-favorite")
    public ResponseEntity<Void> removeFavorite(
            @RequestParam("show_id") String showId,
            Authentication userAuth) {

        if (userAuth == null
                || !(userAuth.getPrincipal() instanceof BuzzUser user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (showId == null || showId.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        boolean removed = favoritesService.removeFavorite(
                user.getUserId(),
                showId
        );

        if (!removed) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
