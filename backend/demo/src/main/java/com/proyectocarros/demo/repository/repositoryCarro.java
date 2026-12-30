package com.proyectocarros.demo.repository;

import com.proyectocarros.demo.entity.Carro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface repositoryCarro extends JpaRepository<Carro, Long> {
    
}
