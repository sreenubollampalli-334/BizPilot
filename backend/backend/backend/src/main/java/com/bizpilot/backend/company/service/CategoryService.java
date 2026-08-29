package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CategoryResponse;
import com.bizpilot.backend.company.dto.CreateCategoryRequest;
import com.bizpilot.backend.company.dto.UpdateCategoryRequest;
import com.bizpilot.backend.company.entity.Category;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.enums.CategoryStatus;
import com.bizpilot.backend.company.repository.CategoryRepository;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;

    @Transactional
    public CategoryResponse createCategory(
            Long companyId,
            CreateCategoryRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(company, authenticatedEmail);

        checkManagePermission(membership);

        String name = request.getName().trim();

        if (categoryRepository.existsByCompanyAndName(
                company, name)) {

            throw new RuntimeException(
                    "Category with this name already exists"
            );
        }

        Category category = Category.builder()
                .company(company)
                .name(name)
                .description(
                        request.getDescription() == null
                                ? null
                                : request.getDescription().trim()
                )
                .status(CategoryStatus.ACTIVE)
                .build();

        Category savedCategory =
                categoryRepository.save(category);

        return toResponse(savedCategory);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories(
            Long companyId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(company, authenticatedEmail);

        return categoryRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategory(
            Long companyId,
            Long categoryId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(company, authenticatedEmail);

        Category category =
                categoryRepository
                        .findByIdAndCompany(
                                categoryId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Category not found"
                                )
                        );

        return toResponse(category);
    }

    @Transactional
    public CategoryResponse updateCategory(
            Long companyId,
            Long categoryId,
            UpdateCategoryRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(company, authenticatedEmail);

        checkManagePermission(membership);

        Category category =
                categoryRepository
                        .findByIdAndCompany(
                                categoryId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Category not found"
                                )
                        );

        String name = request.getName().trim();

        if (categoryRepository
                .existsByCompanyAndNameAndIdNot(
                        company,
                        name,
                        categoryId
                )) {

            throw new RuntimeException(
                    "Another category with this name already exists"
            );
        }

        category.setName(name);

        category.setDescription(
                request.getDescription() == null
                        ? null
                        : request.getDescription().trim()
        );

        Category updatedCategory =
                categoryRepository.save(category);

        return toResponse(updatedCategory);
    }

    @Transactional
    public CategoryResponse deactivateCategory(
            Long companyId,
            Long categoryId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(company, authenticatedEmail);

        checkManagePermission(membership);

        Category category =
                categoryRepository
                        .findByIdAndCompany(
                                categoryId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Category not found"
                                )
                        );

        if (category.getStatus()
                == CategoryStatus.INACTIVE) {

            throw new RuntimeException(
                    "Category is already inactive"
            );
        }

        category.setStatus(CategoryStatus.INACTIVE);

        return toResponse(
                categoryRepository.save(category)
        );
    }

    @Transactional
    public CategoryResponse reactivateCategory(
            Long companyId,
            Long categoryId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(company, authenticatedEmail);

        checkManagePermission(membership);

        Category category =
                categoryRepository
                        .findByIdAndCompany(
                                categoryId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Category not found"
                                )
                        );

        if (category.getStatus()
                == CategoryStatus.ACTIVE) {

            throw new RuntimeException(
                    "Category is already active"
            );
        }

        category.setStatus(CategoryStatus.ACTIVE);

        return toResponse(
                categoryRepository.save(category)
        );
    }

    private Company getCompany(Long companyId) {

        return companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }

    private CompanyMembership getActiveMembership(
            Company company,
            String authenticatedEmail) {

        User user = userRepository
                .findByEmail(authenticatedEmail)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Authenticated user not found"
                        )
                );

        CompanyMembership membership =
                membershipRepository
                        .findByCompanyAndUser(
                                company,
                                user
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this company"
                                )
                        );

        if (!"ACTIVE".equals(
                membership.getStatus())) {

            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        return membership;
    }

    private void checkManagePermission(
            CompanyMembership membership) {

        String role =
                membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to manage categories"
            );
        }
    }

    private CategoryResponse toResponse(
            Category category) {

        return CategoryResponse.builder()
                .id(category.getId())
                .companyId(
                        category.getCompany().getId()
                )
                .name(category.getName())
                .description(
                        category.getDescription()
                )
                .status(category.getStatus())
                .createdAt(
                        category.getCreatedAt()
                )
                .updatedAt(
                        category.getUpdatedAt()
                )
                .build();
    }
}