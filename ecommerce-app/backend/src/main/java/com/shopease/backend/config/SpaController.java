package com.shopease.backend.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    // Forwards client-side routes (e.g. /cart, /orders) to index.html so React
    // Router can take over. Paths with a dot (main.js, style.css, favicon.svg)
    // are left alone so Spring's static resource handler serves them directly.
    @GetMapping(value = {"/{path:[^\\.]*}", "/**/{path:[^\\.]*}"})
    public String forward() {
        return "forward:/index.html";
    }
}
