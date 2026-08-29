package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SalesOrderStatusSummaryResponse {

    private long draft;

    private long confirmed;

    private long delivered;

    private long completed;

    private long cancelled;

    private long total;
}