"use client";
import Link from "next/link";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { decodeRouteParam } from "@/lib/utils";
export function BreadcrumbUI({ className }) {
  const pathname = usePathname().split("/");
  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {pathname.map((path, i, arr) => {
          const link = path ? pathname.slice(0, i + 1).join("/") : "/";
          const label = decodeRouteParam(path);
          if (arr.length - 1 === i) {
            return (
              <BreadcrumbItem key={path}>
                <BreadcrumbPage>{label}</BreadcrumbPage>
              </BreadcrumbItem>
            );
          }
          return (
            <Fragment key={path}>
              <BreadcrumbItem>
                <BreadcrumbLink className="text-tertiary" asChild>
                  <Link href={link}>{label || "Home"}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
