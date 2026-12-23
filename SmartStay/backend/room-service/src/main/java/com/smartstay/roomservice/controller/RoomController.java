package com.smartstay.roomservice.controller;

import com.smartstay.roomservice.entity.Room;
import com.smartstay.roomservice.repository.RoomRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomRepository repository;

    public RoomController(RoomRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Room> getAllRooms(
            @RequestParam(required = false) String type) {
        if (type != null && !type.isBlank()) {
            return repository.findByTypeIgnoreCaseAndActiveTrue(type);
        }
        return repository.findByActiveTrue();
    }

    @GetMapping("/{id}")
    public Room getRoom(@PathVariable Long id) {
        return findRoom(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Room createRoom(@Valid @RequestBody Room room) {
        if (repository.existsByRoomNumber(room.getRoomNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Room number already exists");
        }

        room.setId(null);
        return repository.save(room);
    }

    @PutMapping("/{id}")
    public Room updateRoom(
            @PathVariable Long id,
            @Valid @RequestBody Room updatedRoom) {

        Room room = findRoom(id);

        if (repository.existsByRoomNumberAndIdNot(
                updatedRoom.getRoomNumber(), id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Room number already exists");
        }

        room.setRoomNumber(updatedRoom.getRoomNumber());
        room.setType(updatedRoom.getType());
        room.setDescription(updatedRoom.getDescription());
        room.setPricePerNight(updatedRoom.getPricePerNight());
        room.setCapacity(updatedRoom.getCapacity());
        room.setActive(updatedRoom.isActive());

        return repository.save(room);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoom(@PathVariable Long id) {
        Room room = findRoom(id);
        room.setActive(false);
        repository.save(room);
    }

    private Room findRoom(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Room not found"));
    }
}