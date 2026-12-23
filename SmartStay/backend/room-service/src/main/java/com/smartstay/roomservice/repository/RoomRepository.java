package com.smartstay.roomservice.repository;

import com.smartstay.roomservice.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    boolean existsByRoomNumber(String roomNumber);

    boolean existsByRoomNumberAndIdNot(String roomNumber, Long id);

    List<Room> findByActiveTrue();

    List<Room> findByTypeIgnoreCaseAndActiveTrue(String type);
}