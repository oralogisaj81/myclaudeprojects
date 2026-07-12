package com.shopease.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ShippingAddress {

    @Column(name = "ship_full_name", nullable = false)
    private String fullName;

    @Column(name = "ship_address", nullable = false)
    private String address;

    @Column(name = "ship_city", nullable = false)
    private String city;

    @Column(name = "ship_zip", nullable = false)
    private String zip;

    protected ShippingAddress() {
    }

    public ShippingAddress(String fullName, String address, String city, String zip) {
        this.fullName = fullName;
        this.address = address;
        this.city = city;
        this.zip = zip;
    }

    public String getFullName() {
        return fullName;
    }

    public String getAddress() {
        return address;
    }

    public String getCity() {
        return city;
    }

    public String getZip() {
        return zip;
    }
}
