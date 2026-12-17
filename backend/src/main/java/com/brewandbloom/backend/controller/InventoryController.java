package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.inventory.InventoryDtos.*;
import com.brewandbloom.backend.service.inventory.InventoryAdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin/inventory")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class InventoryController {
    private final InventoryAdminService service;

    @GetMapping("/items") public List<Item> items() { return service.list(); }
    @PostMapping("/items") public Item create(@Valid @RequestBody ItemInput request) { return service.create(request); }
    @PutMapping("/items/{id}") public Item update(@PathVariable UUID id, @Valid @RequestBody ItemInput request) { return service.update(id,request); }
    @PatchMapping("/items/{id}/active") public Item active(@PathVariable UUID id, @RequestParam boolean active) { return service.setActive(id,active); }
    @PostMapping("/items/{id}/movements") public Item stock(@PathVariable UUID id, @Valid @RequestBody StockInput request) { return service.stock(id,request); }
    @GetMapping("/movements") public MovementPage history(@RequestParam(required=false) UUID itemId,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="25") int size) { return service.history(itemId,page,size); }
    @GetMapping("/catalog") public Catalog catalog() { return service.catalog(); }
    @GetMapping("/recipes/{target}/{id}") public List<RecipeLine> recipe(@PathVariable Target target,@PathVariable UUID id,
            @RequestParam(required=false) UUID productId,@RequestParam(required=false) UUID sizeId) { return service.recipe(target,id,productId,sizeId); }
    @PutMapping("/recipes/{target}/{id}") public List<RecipeLine> save(@PathVariable Target target,@PathVariable UUID id,
            @RequestParam(required=false) UUID productId,@RequestParam(required=false) UUID sizeId,
            @Valid @RequestBody RecipeInput request) { return service.saveRecipe(target,id,productId,sizeId,request); }
    @PatchMapping("/tracking/{target}/{id}") public void tracking(@PathVariable Target target,@PathVariable UUID id,
            @RequestParam boolean enabled) { service.tracking(target,id,enabled); }
}
