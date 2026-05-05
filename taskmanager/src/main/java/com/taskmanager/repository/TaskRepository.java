package com.taskmanager.repository;

import com.taskmanager.entity.Task;
import com.taskmanager.entity.User;
import com.taskmanager.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByProjectId(Long projectId);

    List<Task> findByAssignee(User assignee);

    List<Task> findByAssigneeAndStatus(User assignee, TaskStatus status);

    @Query("SELECT t FROM Task t WHERE t.assignee.id = :userId AND t.dueDate < :today AND t.status != 'DONE'")
    List<Task> findOverdueTasks(@Param("userId") Long userId, @Param("today") LocalDate today);

    @Query("SELECT DISTINCT t FROM Task t LEFT JOIN t.project.members m " +
            "WHERE t.project.owner.id = :userId OR m.id = :userId")
    List<Task> findAllTasksForUser(@Param("userId") Long userId);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.project.id = :projectId AND t.status = :status")
    Long countByProjectIdAndStatus(@Param("projectId") Long projectId, @Param("status") TaskStatus status);

    @Query("SELECT DISTINCT t FROM Task t LEFT JOIN t.project.members m " +
            "WHERE (t.project.owner.id = :userId OR m.id = :userId) " +
            "AND t.dueDate < :today AND t.status != 'DONE'")
    List<Task> findAllOverdueTasksForUser(@Param("userId") Long userId, @Param("today") LocalDate today);
}