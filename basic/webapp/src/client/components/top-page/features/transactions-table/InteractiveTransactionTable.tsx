"use client";
import "client-only";

import { useEffect, useState } from "react";
import { transactionsCategoryHref } from "@/client/lib/transactions-category-href";
import type { DisplayTransaction } from "@/server/contexts/public-finance/domain/models/display-transaction";
import {
  parseTransactionSort,
  sortTransactionRows,
  transactionSortParams,
  type TransactionSort,
} from "@/client/lib/transaction-sort";
import TransactionTable from "./TransactionTable";
import PCPaginator from "./PCPaginator";
import MobilePaginator from "./MobilePaginator";
import CsvDownloadLink from "@/client/components/transactions/CsvDownloadLink";
import TransactionSortTabs from "@/client/components/transactions/TransactionSortTabs";

interface InteractiveTransactionTableProps {
  slug: string;
  year: number;
  transactions: DisplayTransaction[];
}

export default function InteractiveTransactionTable({
  slug,
  year,
  transactions,
}: InteractiveTransactionTableProps) {
  const [sort, setSort] = useState<TransactionSort>("new");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSort(parseTransactionSort(params.get("sort") ?? undefined, params.get("order") ?? undefined));
    setSelectedCategories(params.get("categories")?.split(",").filter(Boolean) ?? []);
    setFilterType(params.get("filterType"));
    setCurrentPage(Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1));
  }, []);
  const perPage = 50;
  const filtered = transactions.filter((transaction) => {
    if (filterType === "income" && transaction.transactionType !== "income") return false;
    if (filterType === "expense" && transaction.transactionType !== "expense") return false;
    return selectedCategories.length === 0 || selectedCategories.includes(transaction.categoryKey);
  });
  const sorted = sortTransactionRows(filtered, sort, {
    date: (transaction) => new Date(transaction.date).getTime(),
    signedAmount: (transaction) => transaction.amount,
  });
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(currentPage, totalPages);
  const visibleTransactions = sorted.slice((page - 1) * perPage, page * perPage);

  const updateUrl = (params: URLSearchParams) => {
    const query = params.toString();
    const path = `/o/${slug}/${year}/transactions`;
    window.history.pushState(null, "", query ? `${path}?${query}` : path);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", newPage.toString());
    setCurrentPage(newPage);
    updateUrl(params);
  };

  const handleSortChange = (next: TransactionSort) => {
    const params = new URLSearchParams(window.location.search);
    const sortParams = transactionSortParams(next);
    params.set("sort", sortParams.sort);
    params.set("order", sortParams.order);
    // 以前の「支出が多い順」「収入が多い順」は収入・支出だけに絞り込んでいた。並び順を変えたら絞り込みを外す
    params.delete("filterType");

    // Reset to page 1 when sorting changes
    params.set("page", "1");
    setSort(next);
    setFilterType(null);
    setCurrentPage(1);
    updateUrl(params);
  };

  const handleApplyFilter = (selectedKeys: string[]) => {
    const params = new URLSearchParams(window.location.search);

    if (selectedKeys.length > 0) {
      params.set("categories", selectedKeys.join(","));
    } else {
      params.delete("categories");
    }

    // Reset to page 1 when filtering changes
    params.set("page", "1");
    setSelectedCategories(selectedKeys);
    setCurrentPage(1);
    updateUrl(params);
  };

  // 行のカテゴリーのラベルのリンク先。ボタンではなく通常のリンクにして、
  // 新しいタブで開く・リンクのコピーといったブラウザ標準の操作ができるようにする。
  const categoryHref = (categoryKey: string) => {
    const params = new URLSearchParams();
    const sortParams = transactionSortParams(sort);
    if (sort !== "new") {
      params.set("sort", sortParams.sort);
      params.set("order", sortParams.order);
    }
    if (filterType) params.set("filterType", filterType);
    if (selectedCategories.length > 0) params.set("categories", selectedCategories.join(","));
    return transactionsCategoryHref(`/o/${slug}/${year}/transactions`, params, categoryKey);
  };

  const startItem = total === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, total);

  return (
    <>
      {/* SP の並び替えタブ（640px以下で表示） */}
      <TransactionSortTabs current={sort} onChange={handleSortChange} />

      <TransactionTable
        transactions={visibleTransactions}
        allowControl={true}
        sort={sort}
        onSortChange={handleSortChange}
        onApplyFilter={handleApplyFilter}
        selectedCategories={selectedCategories}
        categoryHref={categoryHref}
      />

      {/* ページネーション */}

      {/* PC版レイアウト（641px以上で表示） */}
      <div className="hidden min-[641px]:block py-3.5">
        {/* ページャーとCSVダウンロードリンクのレイアウト */}
        <div className="flex justify-between items-center">
          {/* 左側のスペース（バランス調整用） */}
          <div className="flex-1"></div>

          {/* 中央のページャー */}
          <div className="flex justify-center">
            <PCPaginator
              currentPage={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              maxVisiblePages={7}
            />
          </div>

          {/* 右側のCSVダウンロードリンク */}
          <div className="flex-1 flex justify-end">
            <CsvDownloadLink
              slug={slug}
              year={year}
              className="px-4 py-3 text-sm font-bold text-[#004FB8] bg-white hover:bg-gray-50 transition-colors cursor-pointer"
            />
          </div>
        </div>
        {/* 件数表示を下に配置 */}
        <div className="text-center text-sm font-medium text-[#6A7383] leading-5 tracking-[0.5%] mt-3">
          {total}件中 {startItem}-{endItem}件を表示
        </div>
      </div>

      {/* モバイル版レイアウト（640px以下で表示） */}
      <div className="min-[641px]:hidden py-3.5">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-[#6A7383] leading-5 tracking-[0.5%]">
            {total}件中 {startItem}-{endItem}件を表示
          </div>

          <MobilePaginator
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>

        {/* SP版CSVダウンロードリンク */}
        <div className="mt-3 text-right">
          <CsvDownloadLink
            slug={slug}
            year={year}
            className="text-sm font-bold text-[#004FB8] hover:bg-gray-50 transition-all cursor-pointer"
          />
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-gray-500 text-left">
        ※人件費については、各月の人件費が確定した時点で当該月末の金額を表示しています
      </p>
    </>
  );
}
