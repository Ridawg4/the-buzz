
package com.teamwhite.thebuzz.Repositories;

import com.teamwhite.thebuzz.model.Show;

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

    @Query(value="SELECT * FROM shows WHERE dj_id = UUID_TO_BIN(?1)", nativeQuery = true)
    public List<Object[]> getShowByDjId(String djId);


}
