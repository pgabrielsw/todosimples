package br.com.pgabriel.todosimples.repositories;

import br.com.pgabriel.todosimples.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
}
