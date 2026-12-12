
package com.brewandbloom.backend.enums;

public enum ImageType {

    CATEGORY("categories"),
    PRODUCT("products"),
    CUSTOMIZATION_OPTION("customization-options");

    private final String folder;

    ImageType(String folder) {
        this.folder = folder;
    }

    public String getFolder() {
        return "brew-and-bloom/" + folder;
    }
}
