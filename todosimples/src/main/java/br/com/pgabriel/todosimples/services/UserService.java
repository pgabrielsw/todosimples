package br.com.pgabriel.todosimples.services;

import br.com.pgabriel.todosimples.models.User;
import br.com.pgabriel.todosimples.repositories.TaskRepository;
import br.com.pgabriel.todosimples.repositories.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UserService {

    private UserRepository userRepository;

    private TaskRepository taskRepository;


    public UserService(UserRepository userRepository, TaskRepository taskRepository) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
    }

    public User findById(Long id){
        Optional<User> user = this.userRepository.findById(id);
        return user.orElseThrow(() -> new RuntimeException("Usuario não encontrado! Id: " + "" + id + "" + "Tipo: " + User.class.getName()));
    }

    @Transactional // Usar sempre que for fazer algo no banco ex: salvar. tudo que for alterar/salvar utilizar
    public User create(User obj){
        obj.setId(null);
        obj = this.userRepository.save(obj);
        this.taskRepository.saveAll(obj.getTasks());
        return obj;
    }

    @Transactional
    public User update(User obj){
        User newObj = findById(obj.getId());
        newObj.setPassword(obj.getPassword());
        return this.userRepository.save(newObj);
    }

    public void delete(Long id){
        findById(id);
        try {
            this.userRepository.deleteById(id);
        } catch (Exception e){
            throw new RuntimeException("Não é possivel excluir, pois já existem entidades relacionadas.");
        }
    }
}
