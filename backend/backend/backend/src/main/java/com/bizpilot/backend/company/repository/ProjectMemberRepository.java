package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Employee;
import com.bizpilot.backend.company.entity.Project;
import com.bizpilot.backend.company.entity.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectMemberRepository
        extends JpaRepository<ProjectMember, Long> {

    List<ProjectMember> findByProject(Project project);

    List<ProjectMember> findByProjectAndStatus(
            Project project,
            String status
    );

    Optional<ProjectMember> findByProjectAndEmployee(
            Project project,
            Employee employee
    );

    Optional<ProjectMember> findByIdAndProject(
            Long id,
            Project project
    );

    boolean existsByProjectAndEmployee(
            Project project,
            Employee employee
    );

    boolean existsByProjectAndEmployeeAndStatus(
            Project project,
            Employee employee,
            String status
    );
}