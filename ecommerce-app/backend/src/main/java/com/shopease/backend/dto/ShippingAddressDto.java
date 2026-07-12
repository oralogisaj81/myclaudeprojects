package com.shopease.backend.dto;

import com.shopease.backend.model.ShippingAddress;
import jakarta.validation.constraints.NotBlank;

public record ShippingAddressDto(
        @NotBlank String fullName,
        @NotBlank String address,
        @NotBlank String city,
        @NotBlank String zip
) {
    public static ShippingAddressDto from(ShippingAddress address) {
        return new ShippingAddressDto(address.getFullName(), address.getAddress(), address.getCity(), address.getZip());
    }

    public ShippingAddress toEntity() {
        return new ShippingAddress(fullName, address, city, zip);
    }
}
